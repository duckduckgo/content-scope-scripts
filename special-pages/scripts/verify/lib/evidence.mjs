import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { git } from './process.mjs';

/**
 * @typedef {import('./pages.mjs').Cell} Cell
 *
 * @typedef {object} CellResult
 * @property {Cell} cell
 * @property {string} url
 * @property {string} text - the start of the page's visible text, after the change
 * @property {string} after
 * @property {string} [before]
 * @property {string} [diff]
 * @property {number} [changedPixels]
 * @property {boolean} [sameSize]
 * @property {boolean} [stable] - false when two renders of the same build differ
 * @property {boolean} [messagesChanged] - the outgoing messages differ between before and after
 * @property {Verdict} [verdict] - with --expect: how the change compares with what was declared
 * @property {string} messages
 * @property {number} messageCount
 * @property {string[]} problems - anything that makes the evidence untrustworthy; empty when clean
 * @property {string[]} warnings - e.g. a missing image, or a refused request to another origin
 *
 * @typedef {object} Summary
 * @property {string} page
 * @property {string} rerun
 * @property {{ sha: string, dirty: boolean, diffSha256: string|null }} head
 * @property {{ ref: string, sha: string, rebuilt: boolean, lockfileDiffers: boolean } | null} base
 * @property {string[]|null} expected - the --expect values, or null when none were declared
 * @property {number|null} buildMs
 * @property {{ os: string, node: string }} environment
 * @property {string[]} notes
 * @property {string[]} afterRelease - checks only the native apps can do
 * @property {boolean} ok
 * @property {CellResult[]} cells
 */

/**
 * @typedef {'EXPECTED'|'UNEXPECTED'|'MISSING'|'UNCHANGED'} Verdict
 */

/**
 * Whether a cell was declared as one that should change: by its id, or by its state name.
 * @param {Cell} cell
 * @param {string[]} expected
 */
export function isExpected(cell, expected) {
    return expected.includes(cell.id) || (cell.stateName !== null && expected.includes(cell.stateName));
}

/**
 * Refuses declarations that cannot be judged, before anything renders: `none` with others,
 * or a value that matches no cell (a typo would otherwise read as MISSING).
 * @param {string[]} expected
 * @param {Cell[]} cells
 */
export function checkExpectations(expected, cells) {
    if (expected.includes('none')) {
        if (expected.length > 1) throw new Error('--expect none cannot be combined with other values');
        return;
    }
    const unmatched = expected.filter((value) => !cells.some((cell) => isExpected(cell, [value])));
    if (unmatched.length) {
        throw new Error(
            `--expect ${unmatched.join(', ')} matches no cell. Use a state name or a cell id: ${cells.map((c) => c.id).join(', ')}`,
        );
    }
}

/**
 * @param {boolean} changed
 * @param {boolean} expected
 * @returns {Verdict}
 */
export function verdictFor(changed, expected) {
    if (changed) return expected ? 'EXPECTED' : 'UNEXPECTED';
    return expected ? 'MISSING' : 'UNCHANGED';
}

/**
 * Messages in a form two runs can compare: each request's correlation `id` is random per run, so
 * it is dropped. Everything else, including order, counts.
 * @param {unknown[]} messages - outgoing messages, as the page sent them
 */
export function comparableMessages(messages) {
    return JSON.stringify(
        messages.map((message) => {
            const m = /** @type {any} */ (message);
            if (!m || typeof m.payload !== 'object' || m.payload === null || !('id' in m.payload)) return m;
            const { id, ...payload } = m.payload;
            return { ...m, payload };
        }),
    );
}

/**
 * Resolves a path the way the person typed it. `npm run -w special-pages` runs scripts from
 * special-pages/, so a relative path is resolved against the folder npm was started in.
 * @param {string} path
 * @param {NodeJS.ProcessEnv} [env]
 */
export function userPath(path, env = process.env) {
    return isAbsolute(path) ? path : resolve(env.INIT_CWD ?? process.cwd(), path);
}

/**
 * Uses the evidence directory the caller passed, or creates a fresh one outside the checkout.
 * @param {string|undefined} requested
 * @returns {Promise<string>}
 */
export async function evidenceDir(requested) {
    if (requested) {
        const dir = userPath(requested);
        await mkdir(dir, { recursive: true });
        return dir;
    }
    return mkdtemp(join(tmpdir(), 'verify-special-page-'));
}

/**
 * Identifies exactly what was tested: the commit, and a hash of any uncommitted change.
 * @param {string} checkoutRoot
 */
export async function revision(checkoutRoot) {
    const sha = await git(['rev-parse', 'HEAD'], checkoutRoot);
    const status = await git(['status', '--porcelain', '--untracked-files=no'], checkoutRoot);
    const diff = status ? await git(['diff', 'HEAD'], checkoutRoot) : '';
    return { sha, dirty: Boolean(status), diffSha256: status ? createHash('sha256').update(diff).digest('hex').slice(0, 16) : null };
}

/**
 * @param {string} dir
 * @param {string} name
 * @param {unknown} value
 */
export async function writeJson(dir, name, value) {
    await writeFile(join(dir, name), JSON.stringify(value, null, 2) + '\n');
}

/**
 * Quotes an argument for the rerun line. Double quotes work the same way in sh, PowerShell
 * and cmd for state strings (which contain & and =, but not quotes or $).
 * @param {string} arg
 */
export function quoteArg(arg) {
    return /^[A-Za-z0-9_./:=,@+-]+$/.test(arg) ? arg : `"${arg.replaceAll('"', '\\"')}"`;
}

/**
 * @param {string} dir
 * @param {Summary} summary
 */
export async function writeSummary(dir, summary) {
    await writeJson(dir, 'summary.json', summary);
    await writeFile(join(dir, 'summary.md'), renderMarkdown(summary));
}

/** @param {Summary} s */
function renderMarkdown(s) {
    const head = `\`${s.head.sha.slice(0, 11)}\`${s.head.dirty ? ` with uncommitted changes (diff sha256 \`${s.head.diffSha256}\`)` : ''}`;
    const lines = [
        `# ${s.page}: ${s.ok ? 'rendered cleanly' : 'problems found'}`,
        '',
        `- Head: ${head}`,
        s.base ? `- Base: \`${s.base.sha.slice(0, 11)}\` (${s.base.ref})` : '- Base: none',
        `- Rerun: \`${s.rerun}\``,
        s.expected ? `- Expected to change: ${s.expected.join(', ')}` : null,
        ...s.notes.map((n) => `- ${n}`),
        '',
        s.base
            ? '| State | Platform | Theme | Verdict | Before | After | Diff | Changed px | Messages | Problems and warnings |'
            : '| State | Platform | Theme | After | Messages | Problems and warnings |',
        s.base ? '|---|---|---|---|---|---|---|---|---|---|' : '|---|---|---|---|---|---|',
    ].filter((line) => line !== null);
    for (const r of s.cells) {
        const state = r.cell.stateName ?? (r.cell.query ? `\`${r.cell.query}\`` : 'empty');
        const notes = [...r.problems.map((p) => `**${p}**`), ...r.warnings].join('<br>') || 'none';
        const row = s.base
            ? [
                  state,
                  r.cell.platform,
                  r.cell.theme,
                  r.verdict ?? '',
                  `[before](${r.before})`,
                  `[after](${r.after})`,
                  `[diff](${r.diff})`,
                  `${r.changedPixels}${r.sameSize ? '' : ' (size changed)'}`,
                  `[${r.messageCount}](${r.messages})${r.messagesChanged ? ' (changed)' : ''}`,
                  notes,
              ]
            : [state, r.cell.platform, r.cell.theme, `[after](${r.after})`, `[${r.messageCount}](${r.messages})`, notes];
        lines.push(`| ${row.join(' | ')} |`);
    }
    lines.push('', '## After release', '', ...s.afterRelease.map((check) => `- ${check}`));
    return lines.join('\n') + '\n';
}

/**
 * What this run cannot prove, because only a native app can: one line per platform rendered.
 * @param {string[]} platforms
 */
export function afterReleaseChecks(platforms) {
    /** @type {Record<string, string>} */
    const where = {
        macos: 'the macOS browser (WebKit webview, real native messages)',
        windows: 'the Windows browser (WebView2, real native messages)',
        ios: 'the iOS browser (WKWebView on a device)',
        android: 'the Android browser (Android WebView on a device)',
        apple: 'the macOS and iOS browsers',
        integration: 'the native app that embeds this page',
    };
    return platforms.map((p) => `Check in ${where[p] ?? `the ${p} app`}: the change, with the app's own data.`);
}
