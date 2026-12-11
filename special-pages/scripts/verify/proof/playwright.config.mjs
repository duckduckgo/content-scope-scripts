// Runs temporary proofs from an evidence folder against this checkout's special-pages build.
// Started by `npm run verify -w special-pages -- prove`, which sets the VERIFY_* variables.
import { statSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { defineConfig } from '@playwright/test';
import { STABLE_CONTEXT } from '../lib/browser.mjs';
import { LOCAL_ORIGIN, PROOF_PROJECTS, proofProject } from '../lib/pages.mjs';

const proofDir = process.env.VERIFY_PROOF_DIR ?? '';
if (!isAbsolute(proofDir) || !statSync(proofDir, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error('VERIFY_PROOF_DIR must name an existing absolute folder. Run proofs with `npm run verify -w special-pages -- prove`.');
}
const artifacts = join(proofDir, 'artifacts');
const { reducedMotion, ...stable } = STABLE_CONTEXT;

// Projects copy the integration tests' projects, so their page objects work unchanged.
export default defineConfig({
    testDir: proofDir,
    testMatch: ['**/*.spec.mjs', '**/*.spec.js'],
    testIgnore: '**/artifacts/**',
    tsconfig: join(import.meta.dirname, 'tsconfig.json'),
    fullyParallel: true,
    forbidOnly: true,
    retries: 0,
    timeout: 60_000,
    expect: { timeout: 5_000 },
    outputDir: join(artifacts, 'test-results'),
    reporter: [
        ['list'],
        ['html', { outputFolder: join(artifacts, 'html'), open: 'never' }],
        ['json', { outputFile: join(artifacts, 'results.json') }],
    ],
    use: {
        baseURL: LOCAL_ORIGIN,
        ...stable,
        contextOptions: { reducedMotion },
        actionTimeout: 5_000,
        trace: 'on',
        screenshot: 'on',
    },
    // prove checks that WebKit starts on this machine; the WebKit projects fall back to Chromium if not.
    projects: PROOF_PROJECTS.map((name) => proofProject(name, process.env.VERIFY_WEBKIT_STARTS === '1')),
});
