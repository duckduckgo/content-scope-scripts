/**
 * Tests for the message bridge in the embedded Chrome MV3 extension, where the bridge runs in an
 * isolated-world content script (build/chrome-mv3/isolated.js) and the page reaches it through the
 * main-world script (build/chrome-mv3/inject.js).
 *
 * Playwright runs every script in one world, so a mock stands in for `chrome.runtime` and for the
 * extension's own isolated-world content script. The scripts are added in the order the extension
 * registers them: the bridge script, the extension's content script, then the main-world script.
 */
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const CONFIG = readFileSync('integration-test/test-pages/message-bridge/config/message-bridge-enabled.json', 'utf8');
// On privileged domains, navigatorInterface sets up navigator.duckduckgo when the script loads, not at init.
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
const ISOLATED = bundle('../build/chrome-mv3/isolated.js');

/**
 * Stands in for chrome.runtime. Requests on the port are answered with `{ ghi: 'jkl' }`.
 * @param {{ exampleFeature: string }} featureSettings - the messageBridge settings the background returns
 */
function mockChromeRuntime(featureSettings) {
    const site = { domain: location.hostname, isBroken: false, allowlisted: false };
    /** @type {any[]} */
    const outgoing = [];
    /** @type {((msg: any) => void)[]} */
    const portListeners = [];
    /** @type {((msg: any) => void)[]} */
    const runtimeListeners = [];
    const port = {
        onMessage: { addListener: (/** @type {any} */ fn) => portListeners.push(fn) },
        onDisconnect: { addListener() {}, removeListener() {} },
        postMessage(/** @type {any} */ msg) {
            outgoing.push(msg);
            const { context, featureName, id } = msg;
            if (id) setTimeout(() => portListeners.forEach((fn) => fn({ context, featureName, id, result: { ghi: 'jkl' } })));
        },
    };
    /** @type {any} */ (window).chrome = {
        runtime: {
            onMessage: { addListener: (/** @type {any} */ fn) => runtimeListeners.push(fn) },
            connect: () => port,
            sendMessage: (/** @type {any} */ _msg, /** @type {(args: any) => void} */ cb) =>
                setTimeout(() =>
                    cb({
                        platform: { name: 'extension' },
                        site: { ...site, enabledFeatures: ['messageBridge'] },
                        featureSettings: { messageBridge: featureSettings },
                    }),
                ),
        },
    };
    /** @type {any} */ (window).__outgoing = outgoing;
    /** @type {any} */ (window).__push = (/** @type {any} */ msg) => runtimeListeners.forEach((fn) => fn(msg));
}

/**
 * Stands in for the extension's isolated-world content script (content-scope-messaging.js): it takes the
 * secret, stops the event, and registers the main-world script.
 */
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
 * @param {import('@playwright/test').Page} page
 * @param {{ exampleFeature: string }} featureSettings
 * @param {string} [main] - the main-world bundle
 */
async function setup(page, featureSettings, main = MAIN) {
    await page.addInitScript(mockChromeRuntime, featureSettings);
    await page.addInitScript({ content: ISOLATED });
    await page.addInitScript(mockExtensionContentScript);
    await page.addInitScript({ content: main });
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
    test('answers a request from the page', async ({ page }) => {
        await setup(page, { exampleFeature: 'enabled' });
        await waitForBridge(page);

        const result = await page.evaluate(() =>
            /** @type {any} */ (navigator).duckduckgo.createMessageBridge('exampleFeature').request('sampleData'),
        );
        const outgoing = await page.evaluate(() => /** @type {any} */ (window).__outgoing);

        expect(result).toStrictEqual({ ghi: 'jkl' });
        expect(outgoing).toMatchObject([{ context: 'contentScopeScripts', featureName: 'exampleFeature', method: 'sampleData' }]);
    });

    test('answers a request on a privileged domain', async ({ page }) => {
        await setup(page, { exampleFeature: 'enabled' }, MAIN_PRIVILEGED);
        await waitForBridge(page);

        const result = await page.evaluate(() =>
            /** @type {any} */ (navigator).duckduckgo.createMessageBridge('exampleFeature').request('sampleData'),
        );

        expect(result).toStrictEqual({ ghi: 'jkl' });
    });

    test('delivers a push from the background to a subscription', async ({ page }) => {
        await setup(page, { exampleFeature: 'enabled' });
        await waitForBridge(page);

        await page.evaluate(() => {
            /** @type {any} */ (navigator).duckduckgo
                .createMessageBridge('exampleFeature')
                .subscribe('onUpdate', (/** @type {any} */ params) => {
                    /** @type {any} */ (window).__received = params;
                });
        });
        await page.evaluate(() =>
            /** @type {any} */ (window).__push({
                context: 'contentScopeScripts',
                featureName: 'exampleFeature',
                subscriptionName: 'onUpdate',
                params: { hello: 'world' },
            }),
        );

        await expect.poll(() => page.evaluate(() => /** @type {any} */ (window).__received)).toStrictEqual({ hello: 'world' });
    });

    test('does not install a bridge for a feature the config disables', async ({ page }) => {
        await setup(page, { exampleFeature: 'disabled' });
        // Give the isolated script time to init before checking it stayed closed.
        await page.waitForFunction(() => /** @type {any} */ (window).__outgoing !== undefined);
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
