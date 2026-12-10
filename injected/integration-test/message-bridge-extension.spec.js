// Scripts are added in the extension's registration order. Mocks stand in for chrome.runtime and the extension's content script.
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { mockExtensionMessaging } from '@duckduckgo/messaging/lib/test-utils.mjs';
import { ResultsCollector } from './page-objects/results-collector.js';

const CONFIG = readFileSync('integration-test/test-pages/message-bridge/config/message-bridge-enabled.json', 'utf8');
const PRIVILEGED_CONFIG = (() => {
    const config = JSON.parse(CONFIG);
    config.features.navigatorInterface.settings = { privilegedDomains: [{ domain: 'localhost' }] };
    return JSON.stringify(config);
})();
/**
 * @param {string} path
 * @param {string} [config]
 */
const bundle = (path, config = CONFIG) =>
    readFileSync(path, 'utf8')
        .replace('$BUNDLED_CONFIG$', () => config)
        .replace('$TRACKER_LOOKUP$', '{}');
const MAIN = bundle('../build/chrome-mv3/inject.js');
const MAIN_PRIVILEGED = bundle('../build/chrome-mv3/inject.js', PRIVILEGED_CONFIG);
/**
 * @param {{ exampleFeature: string }} featureSettings
 */
const isolated = (featureSettings) => {
    const config = JSON.parse(CONFIG);
    config.features.messageBridge.settings = featureSettings;
    return bundle('../build/chrome-mv3/isolated.js', JSON.stringify(config));
};

function mockExtensionContentScript() {
    const site = { domain: location.hostname, isBroken: false, allowlisted: false };
    addEventListener('ddg-secret', (e) => {
        e.stopImmediatePropagation();
        const argumentsObject = {
            platform: { name: 'extension' },
            site: { ...site, enabledFeatures: ['navigatorInterface'] },
            featureSettings: {},
        };
        dispatchEvent(
            new CustomEvent(/** @type {CustomEvent} */ (e).detail, { detail: JSON.stringify({ type: 'register', argumentsObject }) }),
        );
    });
}

/**
 * @param {ResultsCollector} collector
 * @param {{ exampleFeature: string }} featureSettings
 * @param {string} [main]
 * @param {() => void} [pageScript]
 */
async function setup(collector, featureSettings, main = MAIN, pageScript) {
    const { page } = collector;
    await page.addInitScript(mockExtensionMessaging, {
        messagingContext: collector.messagingContext('exampleFeature'),
        responses: { sampleData: { ghi: 'jkl' } },
    });
    await page.addInitScript({ content: isolated(featureSettings) });
    await page.addInitScript(mockExtensionContentScript);
    await page.addInitScript({ content: main });
    if (pageScript) await page.addInitScript(pageScript);
    await page.goto('/blank.html');
}

/**
 * @param {import('@playwright/test').Page} page
 */
async function waitForBridge(page) {
    await page.waitForFunction(
        () => {
            try {
                return Boolean(/** @type {any} */ (navigator).duckduckgo?.createMessageBridge?.('exampleFeature'));
            } catch {
                return false;
            }
        },
        null,
        { timeout: 2000 },
    );
}

test.describe('Message bridge in the embedded extension', () => {
    test('answers a request from the page', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        await setup(collector, { exampleFeature: 'enabled' });
        await waitForBridge(page);

        const result = await page.evaluate(() =>
            /** @type {any} */ (navigator).duckduckgo.createMessageBridge('exampleFeature').request('sampleData'),
        );
        const calls = await collector.waitForMessage('sampleData');

        expect(result).toStrictEqual({ ghi: 'jkl' });
        expect(calls).toMatchObject([{ payload: { context: 'contentScopeScripts', featureName: 'exampleFeature', method: 'sampleData' } }]);
    });

    test('answers a request on a privileged domain', async ({ page }, testInfo) => {
        await setup(ResultsCollector.create(page, testInfo.project.use), { exampleFeature: 'enabled' }, MAIN_PRIVILEGED);
        await waitForBridge(page);

        const result = await page.evaluate(() =>
            /** @type {any} */ (navigator).duckduckgo.createMessageBridge('exampleFeature').request('sampleData'),
        );

        expect(result).toStrictEqual({ ghi: 'jkl' });
    });

    test("is there for the page's first script", async ({ page }, testInfo) => {
        await setup(ResultsCollector.create(page, testInfo.project.use), { exampleFeature: 'enabled' }, MAIN_PRIVILEGED, () => {
            /** @type {any} */ (window).__firstScript = /** @type {any} */ (navigator).duckduckgo
                .createMessageBridge('exampleFeature')
                .request('sampleData');
        });

        expect(await page.evaluate(() => /** @type {any} */ (window).__firstScript)).toStrictEqual({ ghi: 'jkl' });
    });

    test('delivers a push from the background to a subscription', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        await setup(collector, { exampleFeature: 'enabled' });
        await waitForBridge(page);

        await page.evaluate(() => {
            /** @type {any} */ (navigator).duckduckgo
                .createMessageBridge('exampleFeature')
                .subscribe('onUpdate', (/** @type {any} */ params) => {
                    /** @type {any} */ (window).__received = params;
                });
        });
        await collector.simulateSubscriptionMessage('exampleFeature', 'onUpdate', { hello: 'world' });

        await expect.poll(() => page.evaluate(() => /** @type {any} */ (window).__received)).toStrictEqual({ hello: 'world' });
    });

    test('does not install a bridge for a feature the config disables', async ({ page }, testInfo) => {
        await setup(ResultsCollector.create(page, testInfo.project.use), { exampleFeature: 'disabled' });
        await page.waitForTimeout(200);

        const installed = await page.evaluate(() => {
            try {
                /** @type {any} */ (navigator).duckduckgo.createMessageBridge('exampleFeature');
                return true;
            } catch {
                return false;
            }
        });

        expect(installed).toBe(false);
    });
});
