import { expect } from '@playwright/test';
import { OnboardingPage } from './onboarding.page.js';
import { perPlatform } from 'injected/integration-test/type-helpers.mjs';

export class OnboardingV4Page extends OnboardingPage {
    /**
     * @param {import("@playwright/test").Page} page
     * @param {import("@playwright/test").TestInfo} testInfo
     */
    static create(page, testInfo) {
        const { platformInfo, build } = perPlatform(testInfo.project.use);
        return new OnboardingV4Page(page, build, platformInfo);
    }

    withMockData(data) {
        this.mocks.defaultResponses({
            ...this.defaultResponses,
            ...data,
        });
    }

    /**
     * @param {boolean} adBlockingEnabled
     */
    async checkYouTubeText(adBlockingEnabled) {
        const expectedText = adBlockingEnabled ? 'Watch YouTube ad-free' : 'Play YouTube videos without ads';
        await expect(this.page.getByRole('table')).toContainText(expectedText);
    }

    async importUserData() {
        const { page } = this;
        await page.getByRole('button', { name: 'Import' }).click();
        await page.getByRole('img', { name: 'Completed Action' }).waitFor();
        const calls = await this.mocks.outgoing({ names: ['requestImport'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'requestImport',
                    params: {},
                },
            },
        ]);
    }

    async importUserDataFailedGracefully() {
        const { page } = this;
        await page.getByRole('button', { name: 'Import Now', exact: true }).click();
        await page.getByRole('button', { name: 'Import', exact: true }).waitFor();
        const calls = await this.mocks.outgoing({ names: ['requestImport'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'requestImport',
                    params: {},
                },
            },
        ]);
    }

    async restoreSession() {
        const { page } = this;
        await page.getByRole('button', { name: 'Enable Session Restore' }).click();
        await page.getByRole('img', { name: 'Completed Action' }).waitFor();
        const calls = await this.mocks.outgoing({ names: ['setSessionRestore'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setSessionRestore',
                    params: { enabled: true },
                },
            },
        ]);
    }

    async canToggleRestoreSession() {
        const { page } = this;
        const input = page.getByLabel('Enable Session Restore');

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
        const calls = await this.mocks.outgoing({ names: ['setSessionRestore'] });
        expect(calls).toMatchObject([
            // initial call from skipping:
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setSessionRestore',
                    params: { enabled: false },
                },
            },
            // subsequent calls from toggling:
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setSessionRestore',
                    params: { enabled: true },
                },
            },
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

    async enableEnhancedAdBlocking() {
        const { page } = this;
        await page.getByRole('button', { name: 'Turn on Enhanced Ad Blocking' }).click();
        await expect(page.getByRole('img', { name: 'Completed Action' })).toBeVisible();
        await this.didSetAdBlocking();
    }

    async enableYouTubeAdBlocking() {
        const { page } = this;
        await page.getByRole('button', { name: 'Block Ads' }).click();
        await expect(page.getByRole('img', { name: 'Completed Action' })).toBeVisible();
        await this.didSetAdBlocking();
    }

    async skipAdBlocking() {
        const { page } = this;
        await this.skippedCurrent();
        await page.getByRole('button', { name: 'Next' }).waitFor();
        await this.didSetAdBlocking({ enabled: false }); // important that setAdBlocking() is called when skipped so that native apps can fire a pixel
    }

    async skipYouTubeAdBlocking() {
        const { page } = this;
        await this.skippedCurrent();
        await page.getByRole('button', { name: 'Next' }).waitFor();
        await this.didSetAdBlocking({ enabled: false }); // important that setAdBlocking() is called when skipped so that native apps can fire a pixel
    }

    async didSetAdBlocking({ enabled = true } = {}) {
        const calls = await this.mocks.outgoing({ names: ['setAdBlocking'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setAdBlocking',
                    params: { enabled },
                },
            },
        ]);
    }

    async startBrowsing() {
        const { page } = this;
        await page.getByRole('button', { name: 'Start Browsing' }).click();
        await this.didDismissToAddressBar();
    }

    async didDismissToAddressBar() {
        await this.mocks.waitForCallCount({ method: 'dismissToAddressBar', count: 1 });
        const calls = await this.mocks.outgoing({ names: ['dismissToAddressBar'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'dismissToAddressBar',
                    params: {},
                },
            },
        ]);
    }

    /**
     * @param {import('../app/types').SubmitQueryParams} params
     */
    async didSubmitQuery(params) {
        const calls = await this.mocks.outgoing({ names: ['submitQuery'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'submitQuery',
                    params,
                },
            },
        ]);
    }

    /**
     * @param {import('../types/onboarding.ts').AddFavorites['favorites']} favorites
     */
    async didAddFavorites(favorites) {
        const calls = await this.mocks.outgoing({ names: ['addFavorites'] });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'addFavorites',
                    params: { favorites },
                },
            },
        ]);
    }

    /**
     * Opens customize with the theme row listed, then skips the three rows before it.
     *
     * @param {{ themeVariant?: string }} [options]
     */
    async goToThemeRow({ themeVariant } = {}) {
        this.withInitData({
            stepDefinitions: {
                customize: {
                    rows: ['bookmarks', 'session-restore', 'home-shortcut', 'theme'],
                    ...(themeVariant ? { themeVariant } : {}),
                },
            },
        });
        await this.reducedMotion();
        await this.openPage({ env: 'app', page: 'customize' });
        for (let i = 0; i < 3; i++) {
            await this.skippedCurrent();
        }
        await this.page.getByRole('radiogroup', { name: 'Pick a color theme that suits you' }).waitFor();
    }

    /**
     * @param {string} name - the colour's label, such as 'Violet'
     */
    async themeIsSelected(name) {
        await expect(this.page.getByRole('radio', { name, exact: true })).toHaveAttribute('aria-checked', 'true');
    }

    /**
     * @param {string|null} themeVariant - null when nothing should have been sent
     */
    async didSetThemeVariant(themeVariant) {
        if (themeVariant === null) {
            const calls = await this.mocks.outgoing({ names: ['setThemeVariant'] });
            expect(calls).toHaveLength(0);
            return;
        }
        const calls = await this.mocks.waitForCallCount({ method: 'setThemeVariant', count: 1 });
        expect(calls).toMatchObject([
            {
                payload: {
                    context: 'specialPages',
                    featureName: 'onboarding',
                    method: 'setThemeVariant',
                    params: { themeVariant },
                },
            },
        ]);
    }

    async didNotAddFavorites() {
        const calls = await this.mocks.outgoing({ names: ['addFavorites'] });
        expect(calls).toHaveLength(0);
    }

    /**
     * @param {{ steps?: string[], region?: string }} [options]
     */
    async goToTopSitesPicker({ steps = ['welcome', 'getStarted', 'customize', 'topSitesPicker', 'addressBarMode'], region } = {}) {
        this.withInitData({ stepDefinitions: null, steps, region });
        await this.reducedMotion();
        await this.openPage({ env: 'app', page: 'topSitesPicker' });
        await this.page.getByRole('button', { name: 'Skip' }).waitFor({ timeout: 1000 });
    }

    /**
     * @param {{ steps?: string[] }} [options]
     */
    async goToStepBeforeTopSitesPicker({ steps = ['welcome', 'getStarted', 'customize', 'topSitesPicker', 'addressBarMode'] } = {}) {
        this.withInitData({ stepDefinitions: null, steps });
        await this.reducedMotion();
        await this.openPage({ env: 'app', page: 'customize' });
        await this.skippedBookmarksBar();
        await this.skippedSessionRestore();
        await this.skippedShowHomeButton();
    }

    /**
     * Opens the addressBarMode step with searchOrChat listed after it, optionally picks Search Only, and moves on.
     * @param {{ searchOnly?: boolean }} [options]
     */
    async goToSearchOrChat({ searchOnly = false } = {}) {
        const { page } = this;
        this.withInitData({ stepDefinitions: null, steps: ['welcome', 'getStarted', 'addressBarMode', 'searchOrChat'] });
        await this.reducedMotion();
        await this.openPage({ env: 'app', page: 'addressBarMode' });
        if (searchOnly) {
            await page.getByRole('button', { name: 'Search Only' }).click();
        }
        await page.getByRole('button', { name: 'Next' }).click();
        await page.getByRole('textbox').waitFor({ timeout: 1000 });
    }

    /**
     * Opens getStarted with downloadReason in steps and the given reasons in `paths.downloadReason`.
     * @param {Record<string, { steps: string[] }>} downloadReasonPaths
     * @param {{ steps?: string[] }} [options]
     */
    async goToGetStartedWithReasons(downloadReasonPaths, { steps = ['welcome', 'getStarted', 'downloadReason'] } = {}) {
        this.withInitData({ stepDefinitions: null, steps, paths: { downloadReason: downloadReasonPaths } });
        await this.reducedMotion();
        await this.openPage({ env: 'app', page: 'getStarted' });
    }

    /**
     * The named messages the page sent, in the order it sent them.
     * @param {string[]} names
     */
    async sentMessages(names) {
        const calls = await this.mocks.outgoing({ names });
        return calls.map((call) => ({ method: call.payload.method, params: call.payload.params }));
    }

    async hasAdditionalInformationV4() {
        const { page } = this;
        await expect(page.getByText('Set things up just the way you want.')).toBeVisible();
    }

    async showDockInstructions() {
        const { page } = this;
        await page.getByRole('button', { name: 'Show Me How' }).click();
        await expect(page.getByText('Hold control and click the DuckDuckGo app icon')).toBeVisible();
    }

    async dismissDockInstructions() {
        const { page } = this;
        await page.getByRole('button', { name: 'Next' }).click();
    }
}
