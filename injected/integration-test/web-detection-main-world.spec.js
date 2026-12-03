import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { ResultsCollector } from './page-objects/results-collector.js';

const CONFIG = './integration-test/test-pages/web-detection/config/config.json';
const PAGE = '/web-detection/pages/no-detection.html';
const FRAMES_PAGE = '/web-detection/pages/main-world-frames.html';

/**
 * A detector that sets `window[name]` to `true` once, when the page loads, using page APIs only.
 *
 * @param {string} name
 * @param {unknown[]} [runConditions] - the frames it runs in, the top frame by default
 */
function setsGlobal(name, runConditions) {
    return {
        state: 'enabled',
        triggers: {
            auto: { state: 'enabled', when: { intervalMs: [0] }, ...(runConditions && { runConditions }) },
            breakageReport: { state: 'disabled' },
        },
        actions: [{ define: { set: { api: { path: 'Reflect.set', args: [{ api: 'window' }, name, true] } } } }],
    };
}

/**
 * Load the page with `webDetectionMainWorld` in this state with these detectors.
 *
 * @param {import('@playwright/test').Page} page
 * @param {Record<string, any>} projectUse
 * @param {{ state: string, detectors: Record<string, any>, path?: string }} options
 */
async function load(page, projectUse, { state, detectors, path = PAGE }) {
    const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
    config.features.webDetectionMainWorld = { state, hash: '', exceptions: [], settings: { detectors: { test: detectors } } };
    const collector = ResultsCollector.create(page, projectUse);
    collector.withMockResponse({ webDetectionAutoRun: null, breakageReportResult: null });
    await collector.load(path, config);
    return collector;
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 */
function pageGlobal(page, name) {
    return page.evaluate((key) => /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (window))[key], name);
}

/**
 * A global's value in the frames page's iframe with this ID.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} frameId
 * @param {string} name
 */
function frameGlobal(page, frameId, name) {
    return page.evaluate(
        ([id, key]) => {
            const frame = /** @type {HTMLIFrameElement} */ (document.getElementById(id));
            return /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (frame.contentWindow))[key];
        },
        [frameId, name],
    );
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

    test("doesn't run in an about:blank subframe, but runs in other frames its detector allows", async ({ page }, testInfo) => {
        const anyFrame = [{ context: { top: true } }, { context: { frame: true } }];
        await load(page, testInfo.project.use, {
            state: 'enabled',
            detectors: { marker: setsGlobal('mainWorldMarker', anyFrame) },
            path: FRAMES_PAGE,
        });
        await expect.poll(() => pageGlobal(page, 'mainWorldMarker')).toBe(true);
        await expect.poll(() => frameGlobal(page, 'same-origin', 'mainWorldMarker')).toBe(true);
        // The bundle runs in the about:blank frame, as its navigatorInterface shows
        expect(
            await page.evaluate(
                () => typeof (/** @type {HTMLIFrameElement} */ (document.getElementById('blank')).contentWindow?.navigator?.duckduckgo),
            ),
        ).toBe('object');
        expect(await frameGlobal(page, 'blank', 'mainWorldMarker')).toBeUndefined();
    });
});
