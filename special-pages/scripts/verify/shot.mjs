import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { capture, diffPngs, launchWebkit, renderProblems, renderWarnings } from './lib/browser.mjs';
import { assertFreshBuild, buildSpecialPages, integrationPagesDir, prepareBase, repoRoot } from './lib/checkout.mjs';
import {
    afterReleaseChecks,
    checkExpectations,
    comparableMessages,
    evidenceDir,
    isExpected,
    quoteArg,
    revision,
    verdictFor,
    writeJson,
    writeSummary,
} from './lib/evidence.mjs';
import { browserFor, browserNote, buildMatrix, cellUrl, integrationProject, wantsWebkit } from './lib/pages.mjs';

/**
 * @typedef {object} ShotOptions
 * @property {import('./lib/pages.mjs').Page} page
 * @property {{ stateName: string|null, query: string }[]} states
 * @property {import('./lib/pages.mjs').Platform[]} platforms
 * @property {('light'|'dark')[]} themes
 * @property {{ width: number, height: number }} viewport - desktop platforms only
 * @property {string} [base] - git ref to compare against
 * @property {string[]} [expected] - with base: states or cell ids that should change, or ['none']
 * @property {string} [proofDir]
 * @property {boolean} build
 * @property {string[]} argv - the command line, for the rerun line
 */

/**
 * Screenshots each state × platform × theme of one page. With `base`, also renders that ref,
 * compares, and checks that two renders of the current build match.
 * @param {ShotOptions} opts
 */
export async function shot(opts) {
    const { page } = opts;
    const cells = buildMatrix(opts.states, opts.platforms, opts.themes);
    if (opts.expected?.length) {
        if (!opts.base) throw new Error('--expect needs --base: there is nothing to compare against');
        checkExpectations(opts.expected, cells);
    }
    if (!opts.build) await assertFreshBuild(repoRoot);
    const dir = await evidenceDir(opts.proofDir);
    const head = await revision(repoRoot);
    const notes = [
        'Native is simulated: the page runs on its mock transport, and `platform` only changes what the page renders.',
        'Requests to other origins are refused, so the page never reaches the network.',
    ];

    const buildMs = opts.build ? (await buildSpecialPages(repoRoot)).ms : null;
    const base = opts.base ? await prepareBase(opts.base) : null;
    if (base) notes.push("The base was built with this checkout's installed dependencies, including workspace packages.");
    if (base?.lockfileDiffers) notes.push('package-lock.json differs between base and head.');

    const chromiumBrowser = await chromium.launch();
    const webkit = cells.some((c) => wantsWebkit(c.platform)) ? await launchWebkit() : { browser: null, reason: '' };
    notes.push(browserNote([...new Set(cells.map((c) => c.platform))], webkit));
    /** @param {string} platform */
    const browserOf = (platform) =>
        (browserFor(integrationProject(platform), webkit.browser !== null) === 'webkit' && webkit.browser) || chromiumBrowser;
    /** @type {import('./lib/evidence.mjs').CellResult[]} */
    const results = [];
    try {
        for (const cell of cells) {
            const cellDir = join(dir, cell.id);
            await mkdir(cellDir, { recursive: true });
            const url = cellUrl(page, cell);
            const shotOpts = { page, url, platform: cell.platform, theme: cell.theme, viewport: opts.viewport };
            const browser = browserOf(cell.platform);
            const after = await capture(browser, { ...shotOpts, pagesDir: integrationPagesDir(repoRoot) });
            await writeFile(join(cellDir, 'after.png'), after.png);
            await writeJson(cellDir, 'messages.json', after.outgoing);
            const { pageErrors, consoleErrors, requestErrors, blocked } = after;
            await writeJson(cellDir, 'console.json', { pageErrors, consoleErrors, requestErrors, blocked });
            /** @type {import('./lib/evidence.mjs').CellResult} */
            const result = {
                cell,
                url,
                text: after.text,
                after: `${cell.id}/after.png`,
                messages: `${cell.id}/messages.json`,
                messageCount: after.outgoing.length,
                problems: renderProblems('after', after),
                warnings: renderWarnings('after', after),
            };
            if (base) {
                const again = await capture(browser, { ...shotOpts, pagesDir: integrationPagesDir(repoRoot) });
                result.stable =
                    (await diffPngs(chromiumBrowser, after.png, again.png)).changedPixels === 0 &&
                    comparableMessages(after.outgoing) === comparableMessages(again.outgoing);
                if (!result.stable) result.problems.push('after: two renders of the same build differ');
                const before = await capture(browser, { ...shotOpts, pagesDir: integrationPagesDir(base.root) });
                await writeFile(join(cellDir, 'before.png'), before.png);
                await writeJson(cellDir, 'messages-before.json', before.outgoing);
                result.messagesChanged = comparableMessages(before.outgoing) !== comparableMessages(after.outgoing);
                result.problems.push(...renderProblems('before', before));
                result.warnings.push(...renderWarnings('before', before));
                const diff = await diffPngs(chromiumBrowser, before.png, after.png);
                await writeFile(join(cellDir, 'diff.png'), diff.png);
                Object.assign(result, {
                    before: `${cell.id}/before.png`,
                    diff: `${cell.id}/diff.png`,
                    changedPixels: diff.changedPixels,
                    sameSize: diff.sameSize,
                });
                if (opts.expected?.length) {
                    const changed = diff.changedPixels > 0 || !diff.sameSize || result.messagesChanged;
                    result.verdict = verdictFor(changed, isExpected(cell, opts.expected));
                    if (result.verdict === 'UNEXPECTED') result.problems.push('changed, but not declared with --expect');
                    if (result.verdict === 'MISSING') result.problems.push('declared with --expect, but nothing changed');
                }
            }
            results.push(result);
        }
    } finally {
        await chromiumBrowser.close();
        await webkit.browser?.close();
    }

    /** @type {import('./lib/evidence.mjs').Summary} */
    const summary = {
        page: page.name,
        rerun: `npm run verify -w special-pages -- ${opts.argv.map(quoteArg).join(' ')}`,
        head,
        base: base && opts.base ? { ref: opts.base, sha: base.sha, rebuilt: base.rebuilt, lockfileDiffers: base.lockfileDiffers } : null,
        expected: opts.expected?.length ? opts.expected : null,
        buildMs,
        environment: { os: process.platform, node: process.versions.node },
        notes,
        afterRelease: afterReleaseChecks([...new Set(cells.map((c) => c.platform))]),
        ok: results.every((r) => r.problems.length === 0),
        cells: results,
    };
    await writeSummary(dir, summary);
    return { dir, summary };
}
