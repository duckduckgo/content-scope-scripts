#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { doctor } from './doctor.mjs';
import { cleanBases } from './lib/checkout.mjs';
import { loadPage, pageNames, parseList, PROOF_PROJECTS, resolveState, THEMES } from './lib/pages.mjs';
import { prove } from './prove.mjs';
import { shot } from './shot.mjs';

const HELP = `Verify special pages in a real browser, on Windows, macOS or Linux.
Each page's platforms and named states are in special-pages/pages/<name>/verify.mjs.

Usage (from the repo root):
  npm run verify -w special-pages -- doctor [--fix] [--all-states] [--json]
  npm run verify -w special-pages -- states [--page <name>]
  npm run verify -w special-pages -- shot --page <name> [options]
  npm run verify -w special-pages -- prove --proof-dir <path> [options] [-- <Playwright args>]
  npm run verify -w special-pages -- clean

doctor   Checks Node, git, dependencies, browsers and the build, then renders every page's
         default state. --fix installs missing browsers. --all-states renders every named state
         and fails one that renders exactly like default. Exits 1 if a check fails.

states   Lists each page's platforms and named states.

shot     Builds, then screenshots each state x platform x theme of one page into an evidence folder.
  --page <name>         required; one of the pages \`states\` lists
  --state <name|query>  a named state, or URL parameters such as "omnibar.mode=ai&omnibar.enableAi=true".
                        Repeat for several states. Default: the page's "default" state.
  --platform <list>     platforms the page supports (default: its first)
  --theme <list>        ${THEMES.join(',')} (default: light)
  --viewport <WxH>      desktop platforms only (default 1280x800). Each platform renders in the
                        browser and device of its project in special-pages/playwright.config.js.
  --base <ref>          also render <ref>, and add before, diff and a check that renders repeat
  --expect <state|id>   with --base: a state or cell id that should change (repeatable), or "none".
                        Each cell is then EXPECTED, UNEXPECTED, MISSING or UNCHANGED.
  --proof-dir <path>    evidence folder (default: a new temp folder)
  --no-build            reuse the current build; refused if it is not from this working tree
  --json                print the summary as JSON
  Exits 1 if a render throws, a page script or style fails to load, a page is blank,
  (with --base) a cell renders differently twice, or (with --expect) a cell is UNEXPECTED or MISSING.

prove    Builds, then runs the *.spec.mjs proofs in --proof-dir with Playwright, against this build.
         Proofs import { test, expect } from '@verify/test' and page objects from '@pages/...'.
  --proof-dir <path>    required; a folder of proofs that has not run yet
  --platform <list>     ${PROOF_PROJECTS.join(',')} (default: integration)
  --no-build            reuse the current build; refused if it is not from this working tree
  Anything after -- goes to Playwright, e.g. -- --grep customizer
  Exits with Playwright's exit code.

clean    Removes the base checkouts --base made. Never touches evidence folders.`;

/** @param {string} value */
function parseViewport(value) {
    const match = /^(\d+)x(\d+)$/.exec(value);
    if (!match) throw new Error(`--viewport ${value} is not WIDTHxHEIGHT`);
    return { width: Number(match[1]), height: Number(match[2]) };
}

/** @param {string[]} argv - arguments after the script name */
async function main(argv) {
    if (argv.length === 0 || ['--help', '-h', 'help'].includes(argv[0])) {
        console.log(HELP);
        return 0;
    }
    const [command, ...rest] = argv;
    const split = rest.indexOf('--');
    const ours = split === -1 ? rest : rest.slice(0, split);
    const passthrough = split === -1 ? [] : rest.slice(split + 1);
    if (passthrough.length && command !== 'prove') throw new Error('Only prove takes arguments after --');
    const { values } = parseArgs({
        args: ours,
        options: {
            page: { type: 'string' },
            state: { type: 'string', multiple: true, default: [] },
            platform: { type: 'string' },
            theme: { type: 'string', default: 'light' },
            viewport: { type: 'string', default: '1280x800' },
            base: { type: 'string' },
            expect: { type: 'string', multiple: true, default: [] },
            'proof-dir': { type: 'string' },
            'no-build': { type: 'boolean', default: false },
            fix: { type: 'boolean', default: false },
            'all-states': { type: 'boolean', default: false },
            json: { type: 'boolean', default: false },
            help: { type: 'boolean', default: false },
        },
    });

    if (values.help || !command) {
        console.log(HELP);
        return 0;
    }

    if (command === 'doctor') {
        const checks = await doctor({ fix: values.fix, allStates: values['all-states'] });
        if (values.json) console.log(JSON.stringify(checks, null, 2));
        else {
            for (const c of checks) {
                console.log(`${c.ok ? 'ok  ' : 'FAIL'} ${c.name.padEnd(20)} ${c.detail}${c.ok || !c.fix ? '' : `\n     fix: ${c.fix}`}`);
            }
        }
        return checks.every((c) => c.ok) ? 0 : 1;
    }

    if (command === 'states') {
        const names = values.page ? [values.page] : pageNames();
        for (const name of names) {
            const page = await loadPage(name);
            console.log(`${name}  (platforms: ${page.platforms.join(', ')})`);
            for (const [state, query] of Object.entries(page.states)) console.log(`  ${state.padEnd(22)} ${query || '(no parameters)'}`);
        }
        return 0;
    }

    if (command === 'shot') {
        if (!values.page) throw new Error(`--page is required. Pages: ${pageNames().join(', ')}`);
        const page = await loadPage(values.page);
        const states = (values.state.length ? values.state : ['default']).map((s) => resolveState(page, s));
        const { dir, summary } = await shot({
            page,
            states,
            platforms: values.platform ? parseList(values.platform, page.platforms, 'platform') : [page.platforms[0]],
            themes: parseList(values.theme, THEMES, 'theme'),
            viewport: parseViewport(values.viewport),
            base: values.base,
            expected: values.expect,
            proofDir: values['proof-dir'],
            build: !values['no-build'],
            argv,
        });
        if (values.json) console.log(JSON.stringify({ dir, ...summary }, null, 2));
        else {
            for (const r of summary.cells) {
                const diff = r.diff ? ` changed=${r.changedPixels}${r.messagesChanged ? ' messages-changed' : ''}` : '';
                const verdict = r.verdict ? ` ${r.verdict}` : '';
                console.log(
                    `${r.problems.length ? 'FAIL' : 'ok  '} ${r.cell.id}${verdict} messages=${r.messageCount}${diff}  "${r.text.slice(0, 50)}"`,
                );
                for (const problem of r.problems) console.log(`     ${problem}`);
                for (const warning of r.warnings) console.log(`     warning ${warning}`);
            }
            console.log(`\nEvidence: ${dir}\nSummary:  ${dir}/summary.md`);
        }
        return summary.ok ? 0 : 1;
    }

    if (command === 'prove') {
        const { dir, code, rows } = await prove({
            proofDir: values['proof-dir'],
            build: !values['no-build'],
            projects: values.platform ? parseList(values.platform, PROOF_PROJECTS, 'platform') : ['integration'],
            playwrightArgs: passthrough,
            argv,
        });
        /** @type {Record<string, number>} */
        const byStatus = {};
        for (const row of rows) byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
        const counts = Object.entries(byStatus).map(([status, count]) => `${count} ${status}`);
        console.log(`\nProofs: ${counts.join(', ') || 'none ran'}\nEvidence: ${dir}\nSummary:  ${dir}/artifacts/summary.md`);
        return code;
    }

    if (command === 'clean') {
        const { removed, skipped } = await cleanBases();
        for (const dir of removed) console.log(`removed ${dir}`);
        for (const note of skipped) console.log(`skipped ${note}`);
        if (!removed.length && !skipped.length) console.log('nothing to clean');
        return skipped.length ? 1 : 0;
    }

    console.error(`Unknown command: ${command}\n\n${HELP}`);
    return 2;
}

main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
        console.error(error instanceof Error ? error.message : error);
        process.exit(2);
    },
);
