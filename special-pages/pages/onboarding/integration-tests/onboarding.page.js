import { Mocks } from '../../../shared/mocks.js';
import { expect } from '@playwright/test';
import { join } from 'node:path';

/**
 * @typedef {import('injected/integration-test/type-helpers.mjs').Build} Build
 * @typedef {import('injected/integration-test/type-helpers.mjs').PlatformInfo} PlatformInfo
 */

/**
 * @abstract
 */
export class OnboardingPage {
    /**
     * @param {import("@playwright/test").Page} page
     * @param {Build} build
     * @param {PlatformInfo} platform
     */
    constructor(page, build, platform) {
        this.page = page;
        this.build = build;
        this.platform = platform;
        this.mocks = new Mocks(page, build, platform, {
            context: 'specialPages',
            featureName: 'onboarding',
            env: 'development',
        });
        this.page.on('console', console.log);
        this.defaultResponses = {
            requestSetAsDefault: {},
            requestDockOptIn: {},
            requestImport: { enabled: true },
            shouldShowTopSitesPicker: { show: true },
            requestSearchOrChatMode: { mode: 'both' },
            setDownloadReason: {},
            setAiModel: {},
            setDuckAiEnabled: {},
            setNewTabOpensDuckAi: {},
            stepCompleted: {},
            telemetryEvent: {},
            setAdBlocking: {},
            reportPageException: {},
            reportInitException: {},
            setOnboardingInstallOptions: {},
            init: {
                stepDefinitions: {
                    systemSettings: {
                        // this 'dock' is not part of the default
                        rows: ['dock', 'import', 'default-browser'],
                    },
                },
                env: 'development',
            },
        };
        // default mocks - just enough to render the first page without error
        this.mocks.defaultResponses(this.defaultResponses);
        /**
         * Names of requests that the mocked native layer must not answer.
         * @type {string[]}
         */
        this.heldRequestNames = [];
        /**
         * Names of requests that reach the mocked native layer only when the test calls `releaseDelayedRequests`.
         * @type {string[]}
         */
        this.delayedRequestNames = [];
    }

    /**
     * Keeps the named requests from reaching the mocked native layer, so they're neither recorded nor
     * answered, until `releaseDelayedRequests`. Use it to check what the page sends while it waits for an answer.
     *
     * Call this before `openPage`. Windows transport only.
     *
     * @param {string[]} names
     */
    delayRequests(names) {
        this.delayedRequestNames = names;
    }

    /**
     * Waits until the page has sent a request held by `delayRequests`, then sends the held requests on to the
     * mocked native layer, which records and answers them.
     */
    async releaseDelayedRequests() {
        await this.page.waitForFunction(() => /** @type {any} */ (window).__delayedRequests.length > 0);
        await this.page.evaluate(() => /** @type {any} */ (window).__releaseDelayedRequests());
    }

    /**
     * Stops the mocked native layer from answering the named requests, so the page stays
     * in its 'in flight' state for the rest of the test. Use it to hold open a request
     * that a real native dialog keeps open, such as `requestImport`.
     *
     * Call this before `openPage`. Windows transport only.
     *
     * @param {string[]} names
     */
    holdRequests(names) {
        this.heldRequestNames = names;
    }

    /**
     * Queue a config update immediately before the Windows mock replies to a request.
     * @param {string} method
     * @param {string[]} exclude
     */
    excludeBeforeReply(method, exclude) {
        this.exclusion = { method, exclude };
    }

    withInitData(data) {
        this.defaultResponses = { ...this.defaultResponses, init: data };
        this.mocks.defaultResponses(this.defaultResponses);
    }

    /**
     * @param {import('../types/onboarding.ts').TopSitesPickerAnswer} answer
     */
    withTopSitesPickerAnswer(answer) {
        this.defaultResponses = { ...this.defaultResponses, shouldShowTopSitesPicker: answer };
        this.mocks.defaultResponses(this.defaultResponses);
    }

    /**
     * @param {import('../types/onboarding.ts').SearchOrChatMode} answer
     */
    withSearchOrChatModeAnswer(answer) {
        this.defaultResponses = { ...this.defaultResponses, requestSearchOrChatMode: answer };
        this.mocks.defaultResponses(this.defaultResponses);
    }

    /**
     * Sets what the mocked native layer answers to one request.
     * @param {string} method
     * @param {unknown} answer
     */
    withResponse(method, answer) {
        this.defaultResponses = { ...this.defaultResponses, [method]: answer };
        this.mocks.defaultResponses(this.defaultResponses);
    }

    /**
     * Push an onConfigUpdate subscription event (e.g. stepDefinitions.customize.rows for integration tests).
     * @param {{ stepDefinitions?: Record<string, any>; exclude?: string[] }} payload
     */
    async pushConfigUpdate(payload) {
        await this.mocks.simulateSubscriptionMessage('onConfigUpdate', payload);
    }

    /**
     * Opens a page with optional parameters.
     * This method ensures that mocks are installed and routes are set up before navigating to the page.
     *
     * @param {Object} [params] - Optional parameters for opening the page.
     * @param {'app'} [params.env] - Optional parameters for opening the page.
     * @param {import('../app/types.js').Step['id']} [params.page] - Optional start page
     * @param {boolean} [params.willThrow] - Optional flag to simulate an exception
     * @param {boolean} [params.debugState] - Optional flag to show debug state overlay (default: true)
     */
    async openPage({ env = 'app', page = 'welcome', willThrow = false, debugState = true } = {}) {
        await this.mocks.install();
        if (this.heldRequestNames.length > 0) {
            await this.page.addInitScript(holdRequests, { names: this.heldRequestNames });
        }
        if (this.exclusion) {
            await this.page.addInitScript(({ method, exclude }) => {
                const send = window.windowsInteropPostMessage;
                window.windowsInteropPostMessage = (input) => {
                    if (input.Name === method) {
                        send({
                            context: input.Feature,
                            featureName: input.SubFeatureName,
                            subscriptionName: 'onConfigUpdate',
                            params: { exclude },
                        });
                    }
                    return send(input);
                };
            }, this.exclusion);
        }
        if (this.delayedRequestNames.length > 0) {
            await this.page.addInitScript(delayRequests, { names: this.delayedRequestNames });
        }
        const searchParams = new URLSearchParams({ env, page, willThrow: String(willThrow) });
        if (debugState) {
            searchParams.set('debugState', 'true');
        }
        await this.page.route('/**', (route, req) => {
            const url = new URL(req.url());
            // try to serve assets, but change `/` to 'index'
            let filepath = url.pathname;
            if (filepath === '/') filepath = 'index.html';

            return route.fulfill({
                status: 200,
                path: join(this.basePath, filepath),
            });
        });
        await this.page.goto('/' + '?' + searchParams.toString());
    }

    async reducedMotion() {
        await this.page.emulateMedia({ reducedMotion: 'reduce' });
    }

    async darkMode() {
        await this.page.emulateMedia({ colorScheme: 'dark' });
    }

    /**
     * We test the fully built artifacts, so for each test run we need to
     * select the correct HTML file.
     * @return {string}
     */
    get basePath() {
        return this.build.switch({
            windows: () => '../build/windows/pages/onboarding',
            apple: () => '../Sources/ContentScopeScripts/dist/pages/onboarding',
        });
    }

    async skippedCurrent() {
        await this.page.getByRole('button', { name: 'Skip' }).click();
    }

    async showBookmarksBar() {
        const { page } = this;
        await page.getByRole('button', { name: 'Show Bookmarks Bar' }).click();
        await page.getByRole('img', { name: 'Completed Action' }).waitFor();
        const calls = await this.mocks.outgoing({ names: ['setBookmarksBar'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setBookmarksBar',
                    params: { enabled: true },
                },
            },
        ]);
    }

    async skippedBookmarksBar() {
        await this.skippedCurrent();
        await this.page.getByRole('switch', { name: 'Show Bookmarks Bar' }).waitFor();
        const calls = await this.mocks.outgoing({ names: ['setBookmarksBar'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setBookmarksBar',
                    params: { enabled: false },
                },
            },
        ]);
    }

    async skippedSessionRestore() {
        await this.skippedCurrent();
        await this.page.getByRole('switch', { name: 'Enable Session Restore' }).waitFor();
        const calls = await this.mocks.outgoing({ names: ['setSessionRestore'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setSessionRestore',
                    params: { enabled: false },
                },
            },
        ]);
    }

    async skippedShowHomeButton() {
        await this.skippedCurrent();
        await this.page.getByRole('switch', { name: 'Show Home Button' }).waitFor();
        const calls = await this.mocks.outgoing({ names: ['setShowHomeButton'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setShowHomeButton',
                    params: { enabled: false },
                },
            },
        ]);
    }

    async canToggleBookmarksBar() {
        const { page } = this;
        const input = page.getByLabel('Bookmarks Bar');

        // control: ensure we're starting in the 'off' state
        expect(await input.isChecked()).toBe(false);

        // now turn it on
        await input.click();
        await page.waitForTimeout(100);
        expect(await input.isChecked()).toBe(true);

        // and then back off
        await input.click();
        await page.waitForTimeout(100);
        expect(await input.isChecked()).toBe(false);

        // now check the outgoing messages
        const calls = await this.mocks.outgoing({ names: ['setBookmarksBar'] });
        expect(calls).toMatchObject([
            // initial call from skipping:
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setBookmarksBar',
                    params: { enabled: false },
                },
            },
            // subsequent calls from toggling:
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setBookmarksBar',
                    params: { enabled: true },
                },
            },
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setBookmarksBar',
                    params: { enabled: false },
                },
            },
        ]);
    }

    async canToggleHomeButton() {
        const { page } = this;
        const input = page.getByLabel('Home Button');

        // control: ensure we're starting in the 'off' state
        expect(await input.isChecked()).toBe(false);

        // now turn it on
        await input.click();
        await page.waitForTimeout(100);
        expect(await input.isChecked()).toBe(true);

        // and then back off
        await input.click();
        await page.waitForTimeout(100);
        expect(await input.isChecked()).toBe(false);

        // now check the outgoing messages
        const calls = await this.mocks.outgoing({ names: ['setShowHomeButton'] });
        expect(calls).toMatchObject([
            // initial call from skipping:
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setShowHomeButton',
                    params: { enabled: false },
                },
            },
            // subsequent calls from toggling:
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setShowHomeButton',
                    params: { enabled: true },
                },
            },
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setShowHomeButton',
                    params: { enabled: false },
                },
            },
        ]);
    }

    async showHomeButton() {
        const { page } = this;
        await page.getByRole('button', { name: 'Show Home Button' }).click();
        await expect(page.getByRole('img', { name: 'Completed Action' })).toBeVisible();
        const calls = await this.mocks.outgoing({ names: ['setShowHomeButton'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setShowHomeButton',
                    params: { enabled: true },
                },
            },
        ]);
    }

    /**
     * Asserts that a stepCompleted notification was fired with the expected id and next fields.
     * @param {{ id: string, next: string | null }} expectedStep
     */
    async didFireStepCompleted({ id, next }) {
        const calls = await this.mocks.outgoing({ names: ['stepCompleted'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'stepCompleted',
                    params: { id, next },
                },
            },
        ]);
    }

    /**
     * Asserts that telemetryEvent notifications were fired matching the expected attributes list.
     * @param {{name: string, value?: string}[]} expectedAttributes
     */
    async didFireTelemetryEvents(expectedAttributes) {
        const calls = await this.mocks.waitForCallCount({ method: 'telemetryEvent', count: expectedAttributes.length });
        expect(calls).toMatchObject(
            expectedAttributes.map((attributes) => ({
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'telemetryEvent',
                    params: { attributes },
                },
            })),
        );
    }

    /**
     * Asserts that no telemetryEvent with the given attributes was fired.
     * @param {{name: string, value?: string}} attributes
     */
    async didNotFireTelemetryEvent(attributes) {
        const calls = await this.mocks.outgoing({ names: ['telemetryEvent'] });
        const matching = calls.filter((c) => {
            const attrs = c.payload.params?.attributes;
            if (attrs?.name !== attributes.name) return false;
            if (attributes.value !== undefined && attrs?.value !== attributes.value) return false;
            return true;
        });
        expect(matching).toHaveLength(0);
    }

    async keepInTaskbar() {
        const { page } = this;
        const locator = this.build.switch({
            apple: () => page.getByRole('button', { name: 'Keep in Dock' }),
            windows: () => page.getByRole('button', { name: 'Pin to Taskbar' }),
        });
        await locator.click();
        const calls = await this.mocks.waitForCallCount({ method: 'requestDockOptIn', count: 1 });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'requestDockOptIn',
                },
            },
        ]);
    }
}

/**
 * Runs in the page, after the messaging mock and before the application.
 *
 * The Windows mock answers a request only when the message carries an `Id`. This wrapper
 * removes that `Id` from the named requests, so the mock records the call and then sends
 * no response. The application keeps its pending state until the test ends.
 *
 * @param {{names: string[]}} params
 */
function holdRequests(params) {
    const send = window.windowsInteropPostMessage;
    if (typeof send !== 'function') {
        throw new Error('holdRequests supports the Windows transport only');
    }
    window.windowsInteropPostMessage = (input) => {
        if (params.names.includes(input.Name) && 'Id' in input) {
            const held = { ...input };
            delete held.Id;
            return send(held);
        }
        return send(input);
    };
}

/**
 * Runs in the page, after the messaging mock and before the application. Keeps the named requests
 * until the test calls `window.__releaseDelayedRequests`, then sends them on in order.
 *
 * @param {{names: string[]}} params
 */
function delayRequests(params) {
    const send = window.windowsInteropPostMessage;
    if (typeof send !== 'function') {
        throw new Error('delayRequests supports the Windows transport only');
    }
    /** @type {any[]} */
    const delayed = [];
    /** @type {any} */ (window).__delayedRequests = delayed;
    /** @type {any} */ (window).__releaseDelayedRequests = () => delayed.splice(0).forEach((input) => send(input));
    window.windowsInteropPostMessage = (input) => {
        if (params.names.includes(input.Name) && 'Id' in input) {
            delayed.push(input);
            return;
        }
        return send(input);
    };
}
