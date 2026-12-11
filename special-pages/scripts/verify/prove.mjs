import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertFreshBuild, buildSpecialPages, integrationPagesDir, repoRoot } from './lib/checkout.mjs';
import { launchWebkit } from './lib/browser.mjs';
import { browserNote, wantsWebkit } from './lib/pages.mjs';
import { afterReleaseChecks, quoteArg, revision, userPath, writeJson } from './lib/evidence.mjs';
import { run } from './lib/process.mjs';

const config = join(dirname(fileURLToPath(import.meta.url)), 'proof', 'playwright.config.mjs');
const playwrightCli = join(repoRoot, 'node_modules', '@playwright', 'test', 'cli.js');

/**
 * Proof files in a folder, skipping a previous run's artifacts.
 * @param {string} dir
 * @returns {Promise<string[]>}
 */
async function findSpecs(dir) {
    const entries = await readdir(dir, { recursive: true });
    return entries
        .map((entry) => entry.split(sep).join('/'))
        .filter((entry) => /\.spec\.m?js$/.test(entry) && !entry.startsWith('artifacts/'))
        .sort();
}

/**
 * Runs the Playwright proofs in an evidence folder against this checkout's build, with the same
 * routing and message recording as `shot`.
 * @param {{ proofDir?: string, build: boolean, projects: string[], playwrightArgs: string[], argv: string[] }} opts
 */
export async function prove(opts) {
    if (!opts.proofDir) throw new Error('--proof-dir is required: the folder holding the *.spec.mjs proofs');
    const dir = userPath(opts.proofDir);
    if (!existsSync(dir)) throw new Error(`${dir} does not exist`);
    if (existsSync(join(dir, 'artifacts'))) {
        throw new Error(`${dir} has already run (it has artifacts/). Copy the proofs into a new folder and run that.`);
    }
    const specs = await findSpecs(dir);
    if (!specs.length) throw new Error(`No *.spec.mjs proofs in ${dir}`);

    const cwd = join(repoRoot, 'special-pages');
    const webkit = opts.projects.some((p) => wantsWebkit(p)) ? await launchWebkit() : { browser: null, reason: '' };
    await webkit.browser?.close();
    const env = {
        ...process.env,
        VERIFY_PROOF_DIR: dir,
        VERIFY_PAGES_DIR: integrationPagesDir(repoRoot),
        VERIFY_WEBKIT_STARTS: webkit.browser ? '1' : '',
    };
    const args = ['test', '-c', config, ...opts.projects.flatMap((p) => ['--project', p]), ...opts.playwrightArgs];

    // A proof that does not load fails here, in a second, before the build.
    const listing = await run(process.execPath, [playwrightCli, ...args, '--list', '--reporter=list'], { cwd, env });
    if (listing.code !== 0) throw new Error(`The proofs do not load:\n${listing.stdout}${listing.stderr}`);

    const buildMs = opts.build ? (await buildSpecialPages(repoRoot)).ms : (await assertFreshBuild(repoRoot), null);
    const head = await revision(repoRoot);
    const started = Date.now();
    const result = await run(process.execPath, [playwrightCli, ...args], { cwd, env, inherit: true });

    const results = await readFile(join(dir, 'artifacts', 'results.json'), 'utf8').then(JSON.parse, () => null);
    const rows = results ? resultRows(results, dir) : [];
    const { version: playwright } = JSON.parse(
        await readFile(join(repoRoot, 'node_modules', '@playwright', 'test', 'package.json'), 'utf8'),
    );
    const record = {
        specs,
        head,
        buildMs,
        runMs: Date.now() - started,
        exitCode: result.code,
        rerun: `npm run verify -w special-pages -- ${opts.argv.map(quoteArg).join(' ')}  (copy the proofs into a new folder first)`,
        environment: { os: process.platform, node: process.versions.node, playwright },
        notes: [
            "Native is simulated: pages run on their mock transports, or on the page objects' mocks when a proof uses them.",
            browserNote(opts.projects, webkit),
            'Requests to other origins are refused, so pages never reach the network.',
        ],
        afterRelease: afterReleaseChecks(opts.projects),
        tests: rows,
    };
    await writeJson(join(dir, 'artifacts'), 'run.json', record);
    await writeFile(join(dir, 'artifacts', 'summary.md'), renderProofSummary(record));
    return { dir, code: result.code, rows };
}

/**
 * @typedef {object} ProofRow
 * @property {string} title - file › describe › test
 * @property {string} project
 * @property {string} status - passed, failed, timedOut, skipped or interrupted
 * @property {{ name: string, path: string }[]} evidence - attachments, with paths relative to the evidence folder
 * @property {string} [error] - the first line of the first error
 */

/**
 * Flattens a Playwright JSON report into one row per test and project.
 * @param {any} report - the json reporter's output
 * @param {string} dir - evidence folder, for relative attachment paths
 * @returns {ProofRow[]}
 */
export function resultRows(report, dir) {
    /** @type {ProofRow[]} */
    const rows = [];
    /** @param {any} suite @param {string[]} titles */
    const walk = (suite, titles) => {
        const path = suite.title ? [...titles, suite.title] : titles;
        for (const spec of suite.specs ?? []) {
            for (const t of spec.tests ?? []) {
                const last = t.results?.at(-1);
                rows.push({
                    title: [...path, spec.title].join(' › '),
                    project: t.projectName,
                    status: last?.status ?? t.status ?? 'skipped',
                    evidence: (last?.attachments ?? [])
                        .filter((/** @type {any} */ a) => a.path)
                        .map((/** @type {any} */ a) => ({ name: a.name, path: relative(dir, a.path).split(sep).join('/') })),
                    ...(last?.errors?.length ? { error: String(last.errors[0].message ?? '').split('\n')[0] } : {}),
                });
            }
        }
        for (const child of suite.suites ?? []) walk(child, path);
    };
    for (const suite of report.suites ?? []) walk(suite, []);
    return rows;
}

/** @param {{ head: { sha: string, dirty: boolean, diffSha256: string|null }, exitCode: number, rerun: string, notes: string[], afterRelease: string[], tests: ProofRow[] }} r */
function renderProofSummary(r) {
    const head = `\`${r.head.sha.slice(0, 11)}\`${r.head.dirty ? ` with uncommitted changes (diff sha256 \`${r.head.diffSha256}\`)` : ''}`;
    const lines = [
        `# Proofs: ${r.exitCode === 0 ? 'passed' : 'failed'}`,
        '',
        `- Head: ${head}`,
        `- Rerun: \`${r.rerun}\``,
        '- Report: [html](html/index.html)',
        ...r.notes.map((n) => `- ${n}`),
        '',
        '| Test | Project | Status | Evidence |',
        '|---|---|---|---|',
        ...r.tests.map((t) => {
            const evidence = t.evidence.map((e) => `[${e.name}](${e.path.replace(/^artifacts\//, '')})`);
            return `| ${t.title} | ${t.project} | ${t.status}${t.error ? `: ${t.error}` : ''} | ${evidence.join(' ') || 'none'} |`;
        }),
        '',
        '## After release',
        '',
        ...r.afterRelease.map((check) => `- ${check}`),
    ];
    return lines.join('\n') + '\n';
}
