import { test, expect } from '@playwright/test';
import { ResultsCollector } from './page-objects/results-collector.js';

const CONFIG_DIR = './integration-test/test-pages/admiral-stub/config';
const PAGE = '/admiral-stub/pages/index.html';

/**
 * Load the page with `admiralStub` in this state.
 *
 * @param {import('@playwright/test').Page} page
 * @param {Record<string, any>} projectUse
 * @param {string} state
 */
async function load(page, projectUse, state) {
    const collector = ResultsCollector.create(page, projectUse);
    await collector.load(PAGE, `${CONFIG_DIR}/${state}.json`);
    return collector;
}

test.describe('admiralStub', () => {
    test('defines window.admiral before the page runs its scripts', async ({ page }, testInfo) => {
        await load(page, testInfo.project.use, 'enabled');
        expect(await page.evaluate(() => /** @type {any} */ (window).admiralAtParse)).toBe(true);
    });

    test("doesn't define window.admiral when disabled", async ({ page }, testInfo) => {
        await load(page, testInfo.project.use, 'disabled');
        expect(await page.evaluate(() => /** @type {any} */ (window).admiralAtParse)).toBe(false);
        expect(await page.evaluate(() => typeof (/** @type {any} */ (window).admiral))).toBe('undefined');
    });
});
