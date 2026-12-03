import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { ResultsCollector } from './page-objects/results-collector.js';

const CONFIG = './integration-test/test-pages/web-detection/config/config.json';
const PAGE = '/web-detection/pages/no-detection.html';

/**
 * A detector that sets `window[name]` to `true` once, when the page loads, using page APIs only.
 *
 * @param {string} name
 */
function setsGlobal(name) {
    return {
        state: 'enabled',
        triggers: { auto: { state: 'enabled', when: { intervalMs: [0] } }, breakageReport: { state: 'disabled' } },
        actions: [{ define: { set: { api: { path: 'Reflect.set', args: [{ api: 'window' }, name, true] } } } }],
    };
}

/**
 * Load the page with `webDetectionMainWorld` in this state with these detectors, and these
 * `webDetection` detectors.
 *
 * @param {import('@playwright/test').Page} page
 * @param {Record<string, any>} projectUse
 * @param {{ state: string, detectors: Record<string, any>, webDetectionDetectors?: Record<string, any> }} options
 */
async function load(page, projectUse, { state, detectors, webDetectionDetectors = {} }) {
    const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
    config.features.webDetection.settings.detectors = { test: webDetectionDetectors };
    config.features.webDetectionMainWorld = { state, hash: '', exceptions: [], settings: { detectors: { test: detectors } } };
    const collector = ResultsCollector.create(page, projectUse);
    collector.withMockResponse({ webDetectionAutoRun: null, breakageReportResult: null });
    await collector.load(PAGE, config);
    return collector;
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 */
function pageGlobal(page, name) {
    return page.evaluate((key) => /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (window))[key], name);
}

test.describe('webDetectionMainWorld', () => {
    test('runs its detectors in the page world', async ({ page }, testInfo) => {
        await load(page, testInfo.project.use, { state: 'enabled', detectors: { marker: setsGlobal('mainWorldMarker') } });
        await expect.poll(() => pageGlobal(page, 'mainWorldMarker')).toBe(true);
    });

    test("doesn't run when disabled", async ({ page }, testInfo) => {
        await load(page, testInfo.project.use, { state: 'disabled', detectors: { marker: setsGlobal('mainWorldMarker') } });
        await page.waitForLoadState('load');
        // The detector runs on a 0 ms timer after init, so it would have run by now
        await page.waitForTimeout(200);
        expect(await pageGlobal(page, 'mainWorldMarker')).toBeUndefined();
    });

    test('runs alongside webDetection, each with its own detectors', async ({ page }, testInfo) => {
        test.skip(!testInfo.project.name.startsWith('windows'), 'webDetection runs in the page world only on non-Apple bundles');
        await load(page, testInfo.project.use, {
            state: 'enabled',
            detectors: { marker: setsGlobal('mainWorldMarker') },
            webDetectionDetectors: { marker: setsGlobal('webDetectionMarker') },
        });
        await expect.poll(() => pageGlobal(page, 'mainWorldMarker')).toBe(true);
        await expect.poll(() => pageGlobal(page, 'webDetectionMarker')).toBe(true);
    });
});
