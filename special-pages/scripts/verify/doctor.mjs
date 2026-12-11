import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { capture, launchErrorSummary, launchWebkit, renderProblems } from './lib/browser.mjs';
import { buildSpecialPages, integrationPagesDir, repoRoot } from './lib/checkout.mjs';
import { comparableMessages } from './lib/evidence.mjs';
import { browserFor, cellUrl, integrationProject, loadPage, pageNames } from './lib/pages.mjs';
import { run } from './lib/process.mjs';

/**
 * @typedef {{ name: string, ok: boolean, detail: string, fix?: string }} Check
 * @typedef {{ version?: string, optional?: boolean, link?: boolean }} LockEntry
 * @typedef {{ packages?: Record<string, LockEntry> }} Lockfile
 */

/**
 * Compares package-lock.json with npm's record of what is installed
 * (node_modules/.package-lock.json). Optional packages are skipped, since
 * platform-specific binaries are only installed on their own OS.
 * @param {Lockfile} wanted
 * @param {Lockfile} installed
 * @returns {{ missing: string[], mismatched: string[] }}
 */
export function compareLockfiles(wanted, installed) {
    const have = installed.packages ?? {};
    /** @type {string[]} */
    const missing = [];
    /** @type {string[]} */
    const mismatched = [];
    for (const [key, entry] of Object.entries(wanted.packages ?? {})) {
        if (!key.startsWith('node_modules/') || entry.optional) continue;
        const actual = have[key];
        if (!actual) missing.push(key);
        else if (!entry.link && entry.version !== actual.version) mismatched.push(`${key} ${actual.version} != ${entry.version}`);
    }
    return { missing, mismatched };
}

/** @returns {Promise<string|null>} null when Chromium launches, otherwise the first line of the error */
async function tryLaunch() {
    try {
        const browser = await chromium.launch();
        await browser.close();
        return null;
    } catch (error) {
        return launchErrorSummary(String(error instanceof Error ? error.message : error));
    }
}

/**
 * Two renders that look and message the same. A named state that renders like `default` has
 * parameters the page no longer reads.
 * @param {{ png: Buffer, outgoing: unknown[] }} a
 * @param {{ png: Buffer, outgoing: unknown[] }} b
 */
export function sameRender(a, b) {
    return a.png.equals(b.png) && comparableMessages(a.outgoing) === comparableMessages(b.outgoing);
}

/**
 * Checks that this machine can build and render every special page, and fixes what is safe
 * to fix. Each check runs only if the ones it depends on passed. With `allStates`, renders every
 * named state and fails one that renders like `default`.
 * @param {{ fix: boolean, allStates?: boolean }} opts
 * @returns {Promise<Check[]>}
 */
export async function doctor({ fix, allStates = false }) {
    /** @type {Check[]} */
    const checks = [];

    const wantedNode = readFileSync(join(repoRoot, '.nvmrc'), 'utf8').trim().replace(/^v/, '');
    checks.push({
        name: 'node',
        ok: process.versions.node === wantedNode,
        detail: `running ${process.versions.node}, .nvmrc wants ${wantedNode}`,
        fix: `install Node ${wantedNode} (e.g. with fnm, nvm or Volta)`,
    });

    const gitVersion = await run('git', ['--version']).catch(() => null);
    checks.push({
        name: 'git',
        ok: gitVersion?.code === 0,
        detail: gitVersion?.stdout.trim() || 'git not found on PATH',
        fix: 'install git and put it on PATH',
    });

    const hiddenLock = join(repoRoot, 'node_modules', '.package-lock.json');
    if (!existsSync(hiddenLock)) {
        checks.push({ name: 'dependencies', ok: false, detail: 'node_modules is not installed', fix: 'npm ci (repo root)' });
        return checks;
    }
    const { missing, mismatched } = compareLockfiles(
        JSON.parse(readFileSync(join(repoRoot, 'package-lock.json'), 'utf8')),
        JSON.parse(readFileSync(hiddenLock, 'utf8')),
    );
    const depsOk = missing.length === 0 && mismatched.length === 0;
    checks.push({
        name: 'dependencies',
        ok: depsOk,
        detail: depsOk
            ? 'node_modules matches package-lock.json'
            : `${missing.length} missing, ${mismatched.length} at another version: ${[...missing, ...mismatched].slice(0, 5).join('; ')}`,
        fix: 'npm ci (repo root)',
    });
    if (!depsOk) return checks;

    // Launch rather than check a path: headless runs use a separate headless-shell binary,
    // which can be missing while chromium.executablePath() exists.
    const cli = join(repoRoot, 'node_modules', '@playwright', 'test', 'cli.js');
    let launchError = await tryLaunch();
    if (launchError && fix) {
        const result = await run(process.execPath, [cli, 'install', 'chromium'], { cwd: repoRoot });
        launchError = result.code === 0 ? await tryLaunch() : result.stderr.trim().slice(-300);
    }
    checks.push({
        name: 'browser',
        ok: launchError === null,
        detail: launchError === null ? 'chromium launches' : `cannot launch chromium: ${launchError}`,
        fix: 'rerun with --fix, or: npx playwright install chromium',
    });

    // Optional: without WebKit, the platforms the integration tests run in WebKit render in Chromium, and the evidence says so.
    let webkit = await launchWebkit();
    if (!webkit.browser && fix) {
        await run(process.execPath, [cli, 'install', 'webkit'], { cwd: repoRoot });
        webkit = await launchWebkit();
    }
    checks.push({
        name: 'webkit (optional)',
        ok: true,
        detail: webkit.browser ? 'webkit launches' : `${webkit.reason}; WebKit platforms render in Chromium`,
    });

    try {
        const { ms } = await buildSpecialPages(repoRoot);
        checks.push({ name: 'build', ok: true, detail: `special-pages built in ${(ms / 1000).toFixed(1)}s` });
    } catch (error) {
        checks.push({ name: 'build', ok: false, detail: String(error).slice(0, 500), fix: 'fix the build error above' });
        return checks;
    }
    if (launchError !== null) return checks;

    const browsers = { chromium: await chromium.launch(), webkit: webkit.browser };
    try {
        for (const name of pageNames()) {
            const check = { name: `page ${name}`, fix: `npm run verify -w special-pages -- shot --page ${name}` };
            let page;
            try {
                page = await loadPage(name);
            } catch (error) {
                checks.push({ ...check, ok: false, detail: String(error instanceof Error ? error.message : error) });
                continue;
            }
            const platform = page.platforms[0];
            const browser = browsers[browserFor(integrationProject(platform), browsers.webkit !== null)] ?? browsers.chromium;
            const stateNames = allStates ? Object.keys(page.states) : ['default'];
            /** @type {string[]} */
            const problems = [];
            /** @type {import('./lib/browser.mjs').Capture|null} */
            let defaultShot = null;
            for (const stateName of stateNames) {
                const cell = { id: stateName, stateName, query: page.states[stateName], platform, theme: /** @type {const} */ ('light') };
                const shot = await capture(browser, {
                    page,
                    pagesDir: integrationPagesDir(repoRoot),
                    url: cellUrl(page, cell),
                    platform,
                    theme: 'light',
                    viewport: { width: 1280, height: 800 },
                });
                problems.push(...renderProblems(`${stateName} state`, shot));
                if (stateName === 'default') defaultShot = shot;
                else if (defaultShot && sameRender(defaultShot, shot)) {
                    problems.push(`${stateName} state renders exactly like default: is "${cell.query}" still read by the page?`);
                }
            }
            const what = allStates ? `${stateNames.length} state${stateNames.length === 1 ? '' : 's'}` : 'default state';
            checks.push({
                ...check,
                ok: problems.length === 0,
                detail:
                    problems.length === 0
                        ? `${what} on ${platform} (${browser.browserType().name()}): "${defaultShot?.text.slice(0, 60) ?? ''}"`
                        : problems.slice(0, 3).join('; '),
            });
        }
    } finally {
        await browsers.chromium.close();
        await browsers.webkit?.close();
    }
    return checks;
}
