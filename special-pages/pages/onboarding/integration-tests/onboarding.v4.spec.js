import { test, expect } from '@playwright/test';
import { OnboardingV4Page } from './onboarding.v4.page.js';

test.describe('onboarding v4', () => {
    test('stepCompleted includes the next step id', async ({ page }, workerInfo) => {
        const onboarding = OnboardingV4Page.create(page, workerInfo);
        onboarding.withInitData({
            stepDefinitions: null,
        });
        await onboarding.reducedMotion();
        await onboarding.openPage({ env: 'app', page: 'getStarted' });
        await page.getByRole('button', { name: 'Let’s get started!' }).click();
        await page.getByRole('heading', { name: 'Protections activated' }).waitFor({ timeout: 1000 });

        await onboarding.didFireStepCompleted({ id: 'getStarted', next: 'makeDefaultSingle' });
    });

    test.describe('Given I am on the make default step', () => {
        test('Then "Play YouTube videos without ads" appears when ad blocking is enabled (placebo variant)', async ({
            page,
        }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'placebo-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'makeDefaultSingle' });
            await onboarding.checkYouTubeText(false);
        });

        test('Then "Watch YouTube ad-free" appears when ad blocking is enabled (aggressive variant)', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'aggressive-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'makeDefaultSingle' });
            await onboarding.checkYouTubeText(true);
        });

        test('Then "Watch YouTube ad-free" appears when ad blocking is enabled (YouTube variant)', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'youtube-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'makeDefaultSingle' });
            await onboarding.checkYouTubeText(true);
        });
    });

    test.describe('Given I am on the system settings step', () => {
        test('Then I can turn on ad blocking (placebo variant)', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'placebo-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();
            await onboarding.enableEnhancedAdBlocking();
        });

        test('Then I can skip ad blocking (placebo variant)', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'placebo-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();
            await onboarding.skipAdBlocking();
        });

        test('Then I can turn on ad blocking (aggressive variant)', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'aggressive-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();
            await onboarding.enableEnhancedAdBlocking();
        });

        test('Then I can skip ad blocking (aggresive variant)', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'aggressive-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();
            await onboarding.skipAdBlocking();
        });

        test('Then I can turn on ad blocking (YouTube variant)', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'youtube-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();
            await onboarding.enableYouTubeAdBlocking();
        });

        test('Then I can skip ad blocking (YouTube variant)', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import', 'youtube-ad-blocking'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();
            await onboarding.skipYouTubeAdBlocking();
        });
    });

    test.describe('Given I am on the duck player step with ad-free variant', () => {
        test('Then it shows ad-free copy and hides the toggle button', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    duckPlayerSingle: {
                        variant: 'ad-free',
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'duckPlayerSingle' });

            // Ad-free title and subtitle are shown
            await expect(page.getByRole('heading', { name: 'Watch YouTube ad-free!', level: 2 })).toBeVisible();
            await expect(page.getByText(/No need for a premium subscription/)).toBeVisible();

            // Toggle button is hidden
            await expect(page.getByRole('button', { name: 'See Without Duck Player' })).not.toBeVisible();
            await expect(page.getByRole('button', { name: 'See With Duck Player' })).not.toBeVisible();

            // Can advance past the step
            await page.getByRole('button', { name: 'Next' }).click();
        });
    });

    test.describe('Given I am on the duck player step without ad-free variant', () => {
        test('Then it shows default copy and the toggle button', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'duckPlayerSingle' });

            // Default title and subtitle are shown
            await expect(page.getByRole('heading', { name: /Drowning in ads/, level: 2 })).toBeVisible();
            await expect(page.getByText(/No targeted ads/)).toBeVisible();

            // Toggle button is visible
            await expect(page.getByRole('button', { name: 'See Without Duck Player' })).toBeVisible();

            // Can toggle
            await page.getByRole('button', { name: 'See Without Duck Player' }).click();
            await expect(page.getByRole('button', { name: 'See With Duck Player' })).toBeVisible();

            // Can advance past the step
            await page.getByRole('button', { name: 'Next' }).click();
        });

        test('When I click the toggle button, it sends a telemetryEvent', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'duckPlayerSingle' });

            await page.getByRole('button', { name: 'See Without Duck Player' }).click();

            await onboarding.didFireTelemetryEvents([{ name: 'duck_player_toggled' }]);
        });

        test('When I click the toggle button twice, it sends two telemetryEvents', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'duckPlayerSingle' });

            await page.getByRole('button', { name: 'See Without Duck Player' }).click();
            await page.getByRole('button', { name: 'See With Duck Player' }).click();

            await onboarding.didFireTelemetryEvents([{ name: 'duck_player_toggled' }, { name: 'duck_player_toggled' }]);
        });

        test('Mid-playback toggle queues reverse video', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'duckPlayerSingle' });
            // Disable reduced motion so that playVideo() calls video.play()
            // instead of seeking to duration (which fires 'ended' immediately in WebKit).
            await page.emulateMedia({ reducedMotion: 'no-preference' });

            const enabledVideo = page.locator('video[src*="enabled"]');
            const disabledVideo = page.locator('video[src*="disabled"]');

            // End the autoPlay video to reach withDuckPlayer
            await enabledVideo.dispatchEvent('ended');

            // Toggle → toWithoutDuckPlayer (disabled video "plays")
            await page.getByRole('button', { name: 'See Without Duck Player' }).click();
            await expect(page.getByRole('button', { name: 'See With Duck Player' })).toBeVisible();

            // Toggle mid-playback → toWithoutDuckPlayerThenReverse
            // Button changes instantly; disabled video stays visible (current clip finishes)
            await page.getByRole('button', { name: 'See With Duck Player' }).click();
            await expect(page.getByRole('button', { name: 'See Without Duck Player' })).toBeVisible();
            await expect(disabledVideo).toBeVisible();

            // Simulate disabled video ending → reducer plays enabled video (toWithDuckPlayer)
            await disabledVideo.dispatchEvent('ended');
            await expect(enabledVideo).toBeVisible();
            await expect(disabledVideo).toHaveCSS('opacity', '0');
            await expect(page.getByRole('button', { name: 'See Without Duck Player' })).toBeVisible();

            // Simulate enabled video ending → withDuckPlayer
            await enabledVideo.dispatchEvent('ended');
            await expect(page.getByRole('button', { name: 'See Without Duck Player' })).toBeVisible();
        });

        test('Double toggle during playback cancels the reverse', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'duckPlayerSingle' });
            await page.emulateMedia({ reducedMotion: 'no-preference' });

            const enabledVideo = page.locator('video[src*="enabled"]');
            const disabledVideo = page.locator('video[src*="disabled"]');

            // End the autoPlay video to reach withDuckPlayer
            await enabledVideo.dispatchEvent('ended');

            // Toggle → toWithoutDuckPlayer
            await page.getByRole('button', { name: 'See Without Duck Player' }).click();
            await expect(page.getByRole('button', { name: 'See With Duck Player' })).toBeVisible();

            // Toggle mid-playback → toWithoutDuckPlayerThenReverse
            await page.getByRole('button', { name: 'See With Duck Player' }).click();
            await expect(page.getByRole('button', { name: 'See Without Duck Player' })).toBeVisible();

            // Toggle again → back to toWithoutDuckPlayer (reverse cancelled)
            await page.getByRole('button', { name: 'See Without Duck Player' }).click();
            await expect(page.getByRole('button', { name: 'See With Duck Player' })).toBeVisible();

            // Video ends normally → withoutDuckPlayer (no reverse plays)
            await disabledVideo.dispatchEvent('ended');
            await expect(page.getByRole('button', { name: 'See With Duck Player' })).toBeVisible();
        });
    });

    test('shows v4 flow', async ({ page }, workerInfo) => {
        const onboarding = OnboardingV4Page.create(page, workerInfo);
        onboarding.withInitData({
            stepDefinitions: null,
        });
        await onboarding.reducedMotion();
        await onboarding.darkMode();
        await onboarding.openPage();

        // Welcome
        await page.getByText('Welcome to DuckDuckGo').waitFor({ timeout: 1000 });

        // Get started (welcome auto-advances after ~3.7s animation)
        await page.getByRole('heading', { name: 'Hi there' }).waitFor({ timeout: 5000 });
        await page.getByRole('button', { name: 'Let’s get started!' }).click();

        // Make default
        await page.getByRole('heading', { name: 'Protections activated' }).waitFor({ timeout: 1000 });
        await page.getByRole('button', { name: 'Make DuckDuckGo Your Default' }).click();
        await page.getByText('Excellent!').waitFor({ timeout: 1000 });
        await page.getByRole('button', { name: 'Next' }).click();

        // System settings
        await page.getByRole('heading', { name: 'Let\u2019s get you set up!' }).waitFor({ timeout: 1000 });
        const dockButton = onboarding.build.switch({
            windows: () => page.getByRole('button', { name: 'Pin to Taskbar' }),
            apple: () => page.getByRole('button', { name: 'Keep in Dock' }),
        });
        await dockButton.click();
        await page.getByRole('button', { name: 'Import' }).click();
        await page.getByRole('button', { name: 'Next' }).click();

        // Duckplayer
        await page.getByRole('heading', { name: 'Drowning in ads' }).waitFor({ timeout: 1000 });
        await page.getByRole('button', { name: 'See Without Duck Player' }).click();
        await page.getByRole('button', { name: 'See With Duck Player' }).click();
        await page.getByRole('button', { name: 'Next' }).click();

        // Customize
        await page.getByRole('heading', { name: 'Let\u2019s customize a few things' }).waitFor({ timeout: 1000 });
        await page.getByRole('button', { name: 'Show Bookmarks Bar' }).click();
        await page.getByRole('button', { name: 'Enable Session Restore' }).click();
        await page.getByRole('button', { name: 'Show Home Button' }).click();
        await page.getByRole('button', { name: 'Next' }).click();

        // Address bar mode
        await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
        await page.getByRole('button', { name: 'Search & Duck.ai' }).click();
        await page.getByRole('button', { name: 'Search Only' }).click();
        await onboarding.startBrowsing();
    });

    test.describe('init.steps', () => {
        test('Without steps, addressBarMode is the last step and searchOrChat never shows', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({ stepDefinitions: null, exclude: [] });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'addressBarMode' });
            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            await expect(page.getByRole('button', { name: 'Next' })).toHaveCount(0);
            await onboarding.startBrowsing();
            await expect(page.getByRole('heading', { name: 'Try a search or AI chat' })).toHaveCount(0);
        });

        test('With searchOrChat in steps, addressBarMode advances to it and it ends onboarding', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
                steps: ['welcome', 'getStarted', 'makeDefaultSingle', 'systemSettings', 'customize', 'addressBarMode', 'searchOrChat'],
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'addressBarMode' });
            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            // the counter skips searchOrChat, which has none
            await expect(page.getByText('4 of 4')).toBeVisible();
            await expect(page.getByRole('button', { name: 'Start Browsing' })).toHaveCount(0);
            await page.getByRole('button', { name: 'Next' }).click();

            await page.getByRole('heading', { name: 'Try a search or AI chat' }).waitFor({ timeout: 1000 });
            await expect(page.getByText(/\d of \d/)).toHaveCount(0);
            await onboarding.didFireStepCompleted({ id: 'addressBarMode', next: 'searchOrChat' });
            await expect(page.getByRole('button', { name: 'Start Browsing' })).toHaveCount(0);
            // outside the segmented flow, the page keeps choosing the searchOrChat version itself
            expect(await onboarding.sentMessages(['requestSearchOrChatMode'])).toEqual([]);
        });

        test('When a config update removes searchOrChat, addressBarMode goes back to Start Browsing', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
                steps: ['welcome', 'getStarted', 'addressBarMode', 'searchOrChat'],
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'addressBarMode' });
            await page.getByRole('button', { name: 'Next' }).waitFor({ timeout: 1000 });

            await onboarding.pushConfigUpdate({ exclude: ['searchOrChat'] });
            await expect(page.getByRole('button', { name: 'Next' })).toHaveCount(0);
            await onboarding.startBrowsing();
        });

        test('When Duck.ai is off and native leaves out addressBarMode and searchOrChat, customize ends onboarding', async ({
            page,
        }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
                steps: ['welcome', 'getStarted', 'makeDefaultSingle', 'systemSettings', 'customize'],
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });
            await onboarding.skippedBookmarksBar();
            await onboarding.skippedSessionRestore();
            await onboarding.skippedShowHomeButton();
            await expect(page.getByRole('button', { name: 'Next' })).toHaveCount(0);
            await onboarding.startBrowsing();
        });

        test('Without steps, customize advances to addressBarMode and the picker never shows', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({ stepDefinitions: null, exclude: [] });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });
            await onboarding.skippedBookmarksBar();
            await onboarding.skippedSessionRestore();
            await onboarding.skippedShowHomeButton();
            await page.getByRole('button', { name: 'Next' }).click();

            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            await onboarding.didFireStepCompleted({ id: 'customize', next: 'addressBarMode' });
        });

        test('Shows only the listed steps in the page order, ignoring unknown entries and exclude', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
                steps: ['searchOrChat', 'notAStep', 'addressBarMode', 'getStarted'],
                exclude: ['addressBarMode'],
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });
            await page.getByRole('button', { name: 'Let’s get started!' }).click();

            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            // counts only the listed steps
            await expect(page.getByText('1 of 1')).toBeVisible();
            await onboarding.didFireStepCompleted({ id: 'getStarted', next: 'addressBarMode' });
        });
    });

    test.describe('init.paths.downloadReason', () => {
        test('Without a known reason, getStarted goes on to today’s steps and no reason is sent', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToGetStartedWithReasons(
                { somethingNew: { steps: ['customize'] } },
                { steps: ['welcome', 'getStarted', 'downloadReason', 'addressBarMode'] },
            );
            await page.getByRole('button', { name: 'Let’s get started!' }).click();

            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            await expect(page.getByText('1 of 1')).toBeVisible();
            expect(await onboarding.sentMessages(['setDownloadReason', 'stepCompleted'])).toEqual([
                { method: 'stepCompleted', params: { id: 'getStarted', next: 'addressBarMode' } },
            ]);
        });

        test('With one known reason, getStarted goes straight into its steps and sends that reason first', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToGetStartedWithReasons({
                somethingNew: { steps: ['customize'] },
                noAI: { steps: ['addressBarMode', 'notAStep', 'customize'] },
            });
            await page.getByRole('button', { name: 'Let’s get started!' }).click();

            await page.getByRole('heading', { name: 'Let’s customize a few things…' }).waitFor({ timeout: 1000 });
            await expect(page.getByText('1 of 2')).toBeVisible();
            expect(await onboarding.sentMessages(['setDownloadReason', 'stepCompleted'])).toEqual([
                { method: 'setDownloadReason', params: { reason: 'noAI' } },
                { method: 'stepCompleted', params: { id: 'getStarted', next: 'customize' } },
            ]);
        });

        test('A reason with no step the page can show counts as unknown', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToGetStartedWithReasons({
                privateAIChat: { steps: ['notAStep'] },
                noAI: { steps: ['customize'] },
            });
            await page.getByRole('button', { name: 'Let’s get started!' }).click();

            await page.getByRole('heading', { name: 'Let’s customize a few things…' }).waitFor({ timeout: 1000 });
            expect(await onboarding.sentMessages(['setDownloadReason', 'stepCompleted'])).toEqual([
                { method: 'setDownloadReason', params: { reason: 'noAI' } },
                { method: 'stepCompleted', params: { id: 'getStarted', next: 'customize' } },
            ]);
        });

        test('When a config update excludes the path step the user is on, Next doesn’t send the reason again', async ({
            page,
        }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToGetStartedWithReasons({ noAI: { steps: ['addressBarMode', 'searchOrChat'] } });
            await page.getByRole('button', { name: 'Let’s get started!' }).click();
            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });

            await onboarding.pushConfigUpdate({ exclude: ['addressBarMode'] });
            await expect(page.getByText('1 of 1')).toBeVisible();
            await page.getByRole('button', { name: 'Next' }).click();

            await page.getByRole('heading', { name: 'Try a search or AI chat' }).waitFor({ timeout: 1000 });
            expect(await onboarding.sentMessages(['setDownloadReason'])).toEqual([
                { method: 'setDownloadReason', params: { reason: 'noAI' } },
            ]);
        });

        test.describe('With two or more known reasons', () => {
            const reasons = {
                blockAds: { steps: ['searchOrChat', 'addressBarMode'] },
                browserPrivately: { steps: ['customize', 'addressBarMode', 'searchOrChat'] },
            };

            test('getStarted leads to the reason screen, with one choice per reason in the page’s order, none picked and no counter', async ({
                page,
            }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await onboarding.goToGetStartedWithReasons(reasons);
                await page.getByRole('button', { name: 'Let’s get started!' }).click();

                await page.getByRole('heading', { name: 'Set things up your way' }).waitFor({ timeout: 1000 });
                const choices = page.getByRole('radiogroup', { name: 'Set things up your way' }).getByRole('radio');
                await expect(choices).toHaveCount(2);
                await expect(choices.nth(0)).toHaveAccessibleName('Search and browse privately');
                await expect(choices.nth(1)).toHaveAccessibleName('Block ads and pop-ups');
                await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
                await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
                await expect(page.getByText(/\d of \d/)).toHaveCount(0);
                await onboarding.didFireStepCompleted({ id: 'getStarted', next: 'downloadReason' });
            });

            test('When a config update removes the selected reason, Next waits for another choice', async ({ page }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await onboarding.goToGetStartedWithReasons({ ...reasons, noAI: { steps: ['customize'] } });
                await page.getByRole('button', { name: 'Let’s get started!' }).click();
                await page.getByText('Disable AI features').click();
                const next = page.getByRole('button', { name: 'Next' });
                await expect(next).toBeEnabled();

                await onboarding.pushConfigUpdate({ exclude: ['customize'] });
                await expect(page.getByRole('radio', { name: 'Disable AI features' })).toHaveCount(0);
                await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
                await expect(next).toBeDisabled();

                await page.getByText('Block ads and pop-ups').click();
                await next.click();
                await expect(page.getByRole('heading', { name: 'Want easy access to private AI Chat?' })).toBeVisible();
                expect(await onboarding.sentMessages(['setDownloadReason'])).toEqual([
                    { method: 'setDownloadReason', params: { reason: 'blockAds' } },
                ]);
            });

            test('Picking a reason sends it, then shows its steps and counts only those', async ({ page }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await onboarding.goToGetStartedWithReasons(reasons);
                await page.getByRole('button', { name: 'Let’s get started!' }).click();
                await page.getByText('Block ads and pop-ups').click();
                await expect(page.getByRole('radio', { name: 'Block ads and pop-ups' })).toBeChecked();
                await page.getByRole('button', { name: 'Next' }).click();

                await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
                await expect(page.getByText('1 of 1')).toBeVisible();

                await page.getByRole('button', { name: 'Next' }).click();
                await page.getByRole('heading', { name: 'Try a search or AI chat' }).waitFor({ timeout: 1000 });

                expect(await onboarding.sentMessages(['setDownloadReason', 'requestSearchOrChatMode', 'stepCompleted'])).toEqual([
                    { method: 'stepCompleted', params: { id: 'getStarted', next: 'downloadReason' } },
                    { method: 'setDownloadReason', params: { reason: 'blockAds' } },
                    { method: 'stepCompleted', params: { id: 'downloadReason', next: 'addressBarMode' } },
                    { method: 'requestSearchOrChatMode', params: {} },
                    { method: 'stepCompleted', params: { id: 'addressBarMode', next: 'searchOrChat' } },
                ]);
            });

            for (const [request, excluded] of [
                ['setDownloadReason', 'addressBarMode'],
                ['shouldShowTopSitesPicker', 'topSitesPicker'],
            ]) {
                test(`Excluding ${excluded} while waiting for ${request} prepares and reports searchOrChat`, async ({
                    page,
                }, workerInfo) => {
                    test.skip(workerInfo.project.name !== 'windows', 'excludeBeforeReply uses the Windows transport');
                    const onboarding = OnboardingV4Page.create(page, workerInfo);
                    onboarding.excludeBeforeReply(request, [excluded]);
                    onboarding.withSearchOrChatModeAnswer({ mode: 'duckAi' });
                    await onboarding.goToGetStartedWithReasons({ ...reasons, blockAds: { steps: [excluded, 'searchOrChat'] } });
                    await page.getByRole('button', { name: 'Let’s get started!' }).click();
                    await page.getByText('Block ads and pop-ups').click();
                    await page.getByRole('button', { name: 'Next' }).click();

                    await expect(page.getByRole('heading', { name: 'Now, try a private AI chat!' })).toBeVisible();
                    expect(await onboarding.sentMessages(['setDownloadReason', 'requestSearchOrChatMode', 'stepCompleted'])).toEqual([
                        { method: 'stepCompleted', params: { id: 'getStarted', next: 'downloadReason' } },
                        { method: 'setDownloadReason', params: { reason: 'blockAds' } },
                        { method: 'requestSearchOrChatMode', params: {} },
                        { method: 'stepCompleted', params: { id: 'downloadReason', next: 'searchOrChat' } },
                    ]);
                });
            }

            test('Next waits for native to reply to setDownloadReason, and moves on after the timeout when it doesn’t', async ({
                page,
            }, workerInfo) => {
                test.skip(workerInfo.project.name !== 'windows', 'holdRequests works on the Windows transport only');
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                onboarding.holdRequests(['setDownloadReason']);
                await onboarding.goToGetStartedWithReasons(reasons);
                await page.getByRole('button', { name: 'Let’s get started!' }).click();
                await page.getByText('Block ads and pop-ups').click();
                await page.getByRole('button', { name: 'Next' }).click();

                // without a reply, the page is still on the reason screen and hasn't reported the step
                await expect
                    .poll(() => onboarding.sentMessages(['setDownloadReason', 'stepCompleted']), { timeout: 1000 })
                    .toEqual([
                        { method: 'stepCompleted', params: { id: 'getStarted', next: 'downloadReason' } },
                        { method: 'setDownloadReason', params: { reason: 'blockAds' } },
                    ]);
                await expect(page.getByRole('heading', { name: 'Set things up your way' })).toBeVisible();

                await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 4000 });
                expect(await onboarding.sentMessages(['setDownloadReason', 'stepCompleted'])).toEqual([
                    { method: 'stepCompleted', params: { id: 'getStarted', next: 'downloadReason' } },
                    { method: 'setDownloadReason', params: { reason: 'blockAds' } },
                    { method: 'stepCompleted', params: { id: 'downloadReason', next: 'addressBarMode' } },
                ]);
            });

            test('When requestSearchOrChatMode gets no answer, the search version of searchOrChat shows after the timeout', async ({
                page,
            }, workerInfo) => {
                test.skip(workerInfo.project.name !== 'windows', 'holdRequests works on the Windows transport only');
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                onboarding.holdRequests(['requestSearchOrChatMode']);
                await onboarding.goToGetStartedWithReasons(reasons);
                await page.getByRole('button', { name: 'Let’s get started!' }).click();
                await page.getByText('Block ads and pop-ups').click();
                await page.getByRole('button', { name: 'Next' }).click();
                await page.getByRole('button', { name: 'Next' }).click();

                await page.getByRole('heading', { name: 'Now, try a private search!' }).waitFor({ timeout: 4000 });
                await expect(page.getByRole('tablist')).toHaveCount(0);
                const sent = await onboarding.sentMessages(['stepCompleted']);
                expect(sent[sent.length - 1]).toEqual({ method: 'stepCompleted', params: { id: 'addressBarMode', next: 'searchOrChat' } });
            });
        });
    });

    test.describe('Given the aiModel step', () => {
        const chatgpt = { id: 'chatgpt', name: 'ChatGPT' };
        const claude = { id: 'claude', name: 'Claude' };
        const gemma = { id: 'gemma', name: 'Gemma' };

        /** @param {OnboardingV4Page} onboarding */
        async function goToAIModel(onboarding) {
            await onboarding.goToGetStartedWithReasons({ privateAIChat: { steps: ['aiModel', 'systemSettings'] } });
            await onboarding.page.getByRole('button', { name: 'Let’s get started!' }).click();
            await onboarding.page.getByRole('heading', { name: 'Pick an AI to try first' }).waitFor({ timeout: 1000 });
        }

        test('It lists native’s models in its order, with ChatGPT picked to start', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAIModels', { models: [claude, chatgpt, gemma] });
            await goToAIModel(onboarding);

            await expect(page.getByText('1 of 2')).toBeVisible();
            await expect(page.getByText('With Duck.ai, you can swap anytime.')).toBeVisible();
            const group = page.getByRole('radiogroup', { name: 'Pick an AI to try first' });
            await expect(group.getByRole('radio')).toHaveCount(3);
            await expect(group.locator('label')).toHaveText(['Claude', 'ChatGPT', 'Gemma']);
            await expect(page.getByRole('radio', { name: 'ChatGPT' })).toBeChecked();
        });

        test('Without ChatGPT, the first model is picked to start', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAIModels', { models: [gemma, claude] });
            await goToAIModel(onboarding);

            await expect(page.getByRole('radio', { name: 'Gemma' })).toBeChecked();
            await expect(page.getByRole('radio', { name: 'Claude' })).not.toBeChecked();
        });

        test('Next sends the model the user picked, then moves on', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAIModels', { models: [chatgpt, claude, gemma] });
            await goToAIModel(onboarding);

            await page.getByText('Claude').click();
            await expect(page.getByRole('radio', { name: 'Claude' })).toBeChecked();
            await expect(page.getByRole('radio', { name: 'ChatGPT' })).not.toBeChecked();
            await page.getByRole('button', { name: 'Next' }).click();

            await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 1000 });
            expect(await onboarding.sentMessages(['setAiModel', 'stepCompleted'])).toEqual([
                { method: 'stepCompleted', params: { id: 'getStarted', next: 'aiModel' } },
                { method: 'setAiModel', params: { model: 'claude' } },
                { method: 'stepCompleted', params: { id: 'aiModel', next: 'systemSettings' } },
            ]);
        });

        test('Next sends the starting pick when the user keeps it', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAIModels', { models: [gemma, chatgpt] });
            await goToAIModel(onboarding);

            await page.getByRole('button', { name: 'Next' }).click();
            await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 1000 });
            expect(await onboarding.sentMessages(['setAiModel'])).toEqual([{ method: 'setAiModel', params: { model: 'chatgpt' } }]);
        });

        test('stepCompleted waits for native to answer setAiModel', async ({ page }, workerInfo) => {
            test.skip(workerInfo.project.name !== 'windows', 'delayRequests works on the Windows transport only');
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAIModels', { models: [chatgpt] });
            onboarding.delayRequests(['setAiModel']);
            await goToAIModel(onboarding);
            await page.getByRole('button', { name: 'Next' }).click();

            await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 1000 });
            expect(await onboarding.sentMessages(['stepCompleted'])).toEqual([
                { method: 'stepCompleted', params: { id: 'getStarted', next: 'aiModel' } },
            ]);

            await onboarding.releaseDelayedRequests();
            await expect
                .poll(() => onboarding.sentMessages(['setAiModel', 'stepCompleted']))
                .toEqual([
                    { method: 'stepCompleted', params: { id: 'getStarted', next: 'aiModel' } },
                    { method: 'setAiModel', params: { model: 'chatgpt' } },
                    { method: 'stepCompleted', params: { id: 'aiModel', next: 'systemSettings' } },
                ]);
        });

        test('When setAiModel fails, the page still moves on and sends stepCompleted', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAIModels', { models: [chatgpt] });
            // a null answer makes the request reject
            onboarding.withResponse('setAiModel', null);
            await goToAIModel(onboarding);
            await page.getByRole('button', { name: 'Next' }).click();

            await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 1000 });
            await expect
                .poll(() => onboarding.sentMessages(['stepCompleted']))
                .toContainEqual({ method: 'stepCompleted', params: { id: 'aiModel', next: 'systemSettings' } });
        });

        test('Models the page has no icon for are left out', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAIModels', { models: [{ id: 'llama', name: 'Llama' }, gemma] });
            await goToAIModel(onboarding);

            await expect(page.getByRole('radio')).toHaveCount(1);
            await expect(page.getByText('Llama')).toHaveCount(0);
            await expect(page.getByRole('radio', { name: 'Gemma' })).toBeChecked();
        });

        test('When requestAIModels fails, the step is skipped', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            // no mocked answer, so the request fails
            await onboarding.goToGetStartedWithReasons({ privateAIChat: { steps: ['aiModel', 'systemSettings'] } });
            await page.getByRole('button', { name: 'Let’s get started!' }).click();

            await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 3000 });
            await expect(page.getByText('1 of 1')).toBeVisible();
            await onboarding.didFireStepCompleted({ id: 'getStarted', next: 'systemSettings' });
            expect(await onboarding.sentMessages(['setAiModel'])).toEqual([]);
        });

        test('Outside the segmented flow, the step is left out, since there are no models to show', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAIModels', { models: [chatgpt] });
            onboarding.withInitData({ stepDefinitions: null, steps: ['welcome', 'getStarted', 'aiModel', 'systemSettings'] });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });
            await page.getByRole('button', { name: 'Let’s get started!' }).click();

            await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 1000 });
            await onboarding.didFireStepCompleted({ id: 'getStarted', next: 'systemSettings' });
            expect(await onboarding.sentMessages(['requestAIModels'])).toEqual([]);
        });
    });

    test.describe('Given the aiSearchSettings step', () => {
        /** @param {OnboardingV4Page} onboarding */
        async function goToAISearchSettings(onboarding) {
            await onboarding.goToGetStartedWithReasons({ noAI: { steps: ['aiSearchSettings', 'systemSettings'] } });
            await onboarding.page.getByRole('button', { name: 'Let’s get started!' }).click();
            await onboarding.page.getByRole('heading', { name: 'Search without AI' }).waitFor({ timeout: 1000 });
        }

        test('The switches start from the requestAISearchSettings answer', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAISearchSettings', { searchAssist: true, hideAIImages: false });
            await goToAISearchSettings(onboarding);

            await expect(page.getByText('1 of 2')).toBeVisible();
            await expect(page.getByRole('switch', { name: 'Search Assist' })).toBeChecked();
            await expect(page.getByRole('switch', { name: 'Hide AI-generated images' })).not.toBeChecked();
        });

        test('Each switch sends its new value at once, and Next moves on', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAISearchSettings', { searchAssist: false, hideAIImages: true });
            await goToAISearchSettings(onboarding);

            await page.getByRole('switch', { name: 'Search Assist' }).click();
            await page.getByRole('switch', { name: 'Hide AI-generated images' }).click();
            await page.getByRole('switch', { name: 'Search Assist' }).click();
            await expect(page.getByRole('switch', { name: 'Search Assist' })).not.toBeChecked();
            await expect(page.getByRole('switch', { name: 'Hide AI-generated images' })).not.toBeChecked();

            await page.getByRole('button', { name: 'Next' }).click();
            await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 1000 });
            expect(await onboarding.sentMessages(['setSearchAssist', 'setHideAIImages', 'stepCompleted'])).toEqual([
                { method: 'stepCompleted', params: { id: 'getStarted', next: 'aiSearchSettings' } },
                { method: 'setSearchAssist', params: { enabled: true } },
                { method: 'setHideAIImages', params: { enabled: false } },
                { method: 'setSearchAssist', params: { enabled: false } },
                { method: 'stepCompleted', params: { id: 'aiSearchSettings', next: 'systemSettings' } },
            ]);
        });

        test('When the answer isn’t usable, Search Assist starts off and AI images start hidden', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAISearchSettings', { searchAssist: 'yes' });
            await goToAISearchSettings(onboarding);

            await expect(page.getByRole('switch', { name: 'Search Assist' })).not.toBeChecked();
            await expect(page.getByRole('switch', { name: 'Hide AI-generated images' })).toBeChecked();
        });
    });

    test.describe('Given the adBlocking step', () => {
        /** @param {OnboardingV4Page} onboarding */
        async function goToAdBlocking(onboarding) {
            await onboarding.goToGetStartedWithReasons({ blockAds: { steps: ['adBlocking', 'systemSettings'] } });
            await onboarding.page.getByRole('button', { name: 'Let’s get started!' }).click();
            await onboarding.page.getByRole('heading', { name: 'Internet, without the noise' }).waitFor({ timeout: 1000 });
        }

        test('The switches start from the requestAdBlockingSettings answer', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAdBlockingSettings', {
                youTubeAdBlocking: false,
                cookiePopUpProtection: true,
                acceptSomeCookies: true,
            });
            await goToAdBlocking(onboarding);

            await expect(page.getByText('1 of 2')).toBeVisible();
            await expect(page.getByRole('switch', { name: 'Block video ads on YouTube' })).not.toBeChecked();
            await expect(page.getByRole('switch', { name: 'Reject optional cookies' })).toBeChecked();
            await expect(page.getByRole('switch', { name: 'Accept some cookies' })).toBeChecked();
            await expect(page.getByText('You can always adjust later in Settings.')).toBeVisible();
        });

        test('Each switch sends its new value at once, and Next moves on', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAdBlockingSettings', {
                youTubeAdBlocking: true,
                cookiePopUpProtection: true,
                acceptSomeCookies: false,
            });
            await goToAdBlocking(onboarding);

            await page.getByRole('switch', { name: 'Block video ads on YouTube' }).click();
            await page.getByRole('switch', { name: 'Accept some cookies' }).click();
            await page.getByRole('switch', { name: 'Reject optional cookies' }).click();

            await page.getByRole('button', { name: 'Next' }).click();
            await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 1000 });
            expect(
                await onboarding.sentMessages(['setAdBlocking', 'setCookiePopUpProtection', 'setAcceptSomeCookies', 'stepCompleted']),
            ).toEqual([
                { method: 'stepCompleted', params: { id: 'getStarted', next: 'adBlocking' } },
                { method: 'setAdBlocking', params: { enabled: false } },
                { method: 'setAcceptSomeCookies', params: { enabled: true } },
                { method: 'setCookiePopUpProtection', params: { enabled: false } },
                { method: 'stepCompleted', params: { id: 'adBlocking', next: 'systemSettings' } },
            ]);
        });

        test('Accept some cookies shows only while Reject optional cookies is on, and turns off with it', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAdBlockingSettings', {
                youTubeAdBlocking: true,
                cookiePopUpProtection: true,
                acceptSomeCookies: true,
            });
            await goToAdBlocking(onboarding);
            const accept = page.getByRole('switch', { name: 'Accept some cookies' });
            await expect(accept).toBeChecked();

            await page.getByRole('switch', { name: 'Reject optional cookies' }).click();
            await expect(accept).toHaveCount(0);

            await page.getByRole('switch', { name: 'Reject optional cookies' }).click();
            await expect(accept).not.toBeChecked();
            expect(await onboarding.sentMessages(['setCookiePopUpProtection', 'setAcceptSomeCookies'])).toEqual([
                { method: 'setCookiePopUpProtection', params: { enabled: false } },
                { method: 'setCookiePopUpProtection', params: { enabled: true } },
            ]);
        });

        test('When Reject optional cookies starts off, Accept some cookies is hidden', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAdBlockingSettings', {
                youTubeAdBlocking: true,
                cookiePopUpProtection: false,
                acceptSomeCookies: false,
            });
            await goToAdBlocking(onboarding);

            await expect(page.getByRole('switch', { name: 'Reject optional cookies' })).not.toBeChecked();
            await expect(page.getByRole('switch', { name: 'Accept some cookies' })).toHaveCount(0);
        });

        test('When the answer isn’t usable, it starts from the blockAds defaults', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withResponse('requestAdBlockingSettings', {});
            await goToAdBlocking(onboarding);

            await expect(page.getByRole('switch', { name: 'Block video ads on YouTube' })).toBeChecked();
            await expect(page.getByRole('switch', { name: 'Reject optional cookies' })).toBeChecked();
            await expect(page.getByRole('switch', { name: 'Accept some cookies' })).not.toBeChecked();
        });
    });

    const choiceSteps = [
        {
            id: 'keepDuckAI',
            reason: 'noAI',
            title: 'Want the option to chat privately with popular AIs?',
            method: 'setDuckAiEnabled',
            buttons: /** @type {const} */ ([
                ['Keep Duck.ai Off', false],
                ['Turn Duck.ai On', true],
            ]),
        },
        {
            id: 'newTabMode',
            reason: 'privateAIChat',
            title: 'Want new tabs to open with AI chat?',
            method: 'setNewTabOpensDuckAi',
            buttons: /** @type {const} */ ([
                ['Not Now', false],
                ['Open tabs with AI chat', true],
            ]),
        },
    ];

    for (const step of choiceSteps) {
        test.describe(`Given the ${step.id} step`, () => {
            /** @param {OnboardingV4Page} onboarding */
            async function goToStep(onboarding) {
                onboarding.withResponse('requestAISearchSettings', { searchAssist: false, hideAIImages: true });
                // listed out of order: the page puts aiSearchSettings first, then this step, then searchOrChat
                await onboarding.goToGetStartedWithReasons({ [step.reason]: { steps: ['searchOrChat', step.id, 'aiSearchSettings'] } });
                await onboarding.page.getByRole('button', { name: 'Let’s get started!' }).click();
                await onboarding.page.getByRole('heading', { name: 'Search without AI' }).waitFor({ timeout: 1000 });
                await onboarding.page.getByRole('button', { name: 'Next' }).click();
                await onboarding.page.getByRole('heading', { name: step.title }).waitFor({ timeout: 1000 });
            }

            test('The counter shows its place in the path', async ({ page }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await goToStep(onboarding);
                await expect(page.getByText('2 of 2')).toBeVisible();
            });

            for (const [label, enabled] of step.buttons) {
                test(`“${label}” sends ${step.method} with enabled: ${enabled}, then moves on`, async ({ page }, workerInfo) => {
                    const onboarding = OnboardingV4Page.create(page, workerInfo);
                    await goToStep(onboarding);
                    await page.getByRole('button', { name: label }).click();

                    await page.getByRole('heading', { name: /Try a search/ }).waitFor({ timeout: 1000 });
                    const sent = await onboarding.sentMessages([step.method, 'stepCompleted']);
                    expect(sent.slice(-2)).toEqual([
                        { method: step.method, params: { enabled } },
                        { method: 'stepCompleted', params: { id: step.id, next: 'searchOrChat' } },
                    ]);
                });
            }

            test(`The next step’s request waits for native to answer ${step.method}`, async ({ page }, workerInfo) => {
                test.skip(workerInfo.project.name !== 'windows', 'delayRequests works on the Windows transport only');
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                onboarding.delayRequests([step.method]);
                await goToStep(onboarding);
                await page.getByRole('button', { name: step.buttons[1][0] }).click();

                await onboarding.releaseDelayedRequests();
                await page.getByRole('heading', { name: /Try a search/ }).waitFor({ timeout: 1000 });
                const sent = await onboarding.sentMessages([step.method, 'requestSearchOrChatMode', 'stepCompleted']);
                expect(sent.slice(-3)).toEqual([
                    { method: step.method, params: { enabled: true } },
                    { method: 'requestSearchOrChatMode', params: {} },
                    { method: 'stepCompleted', params: { id: step.id, next: 'searchOrChat' } },
                ]);
            });

            test('A double click sends one message', async ({ page }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await goToStep(onboarding);
                await page.getByRole('button', { name: step.buttons[1][0] }).dblclick();

                await page.getByRole('heading', { name: /Try a search/ }).waitFor({ timeout: 1000 });
                expect(await onboarding.sentMessages([step.method])).toEqual([{ method: step.method, params: { enabled: true } }]);
                const completed = await onboarding.sentMessages(['stepCompleted']);
                expect(completed.filter((call) => call.params.id === step.id)).toHaveLength(1);
            });
        });
    }

    test('Without steps, customize leads to addressBarMode, the last step, and neither Duck.ai question shows', async ({
        page,
    }, workerInfo) => {
        const onboarding = OnboardingV4Page.create(page, workerInfo);
        onboarding.withInitData({ stepDefinitions: null });
        await onboarding.reducedMotion();
        await onboarding.openPage({ env: 'app', page: 'customize' });
        await onboarding.skippedBookmarksBar();
        await onboarding.skippedSessionRestore();
        await onboarding.skippedShowHomeButton();
        await page.getByRole('button', { name: 'Next' }).click();
        await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
        await onboarding.startBrowsing();

        const completed = await onboarding.sentMessages(['stepCompleted']);
        expect(completed.map((call) => call.params.next)).not.toContain('newTabMode');
        expect(completed.map((call) => call.params.next)).not.toContain('keepDuckAI');
        expect(await onboarding.sentMessages(['setDuckAiEnabled', 'setNewTabOpensDuckAi'])).toEqual([]);
    });

    test('Without steps, makeDefaultSingle goes straight to systemSettings and asks for no settings', async ({ page }, workerInfo) => {
        const onboarding = OnboardingV4Page.create(page, workerInfo);
        onboarding.withInitData({ stepDefinitions: null });
        await onboarding.reducedMotion();
        await onboarding.openPage({ env: 'app', page: 'makeDefaultSingle' });
        await page.getByRole('button', { name: 'Skip' }).click();

        await page.getByRole('heading', { name: 'Let’s get you set up!' }).waitFor({ timeout: 1000 });
        await onboarding.didFireStepCompleted({ id: 'makeDefaultSingle', next: 'systemSettings' });
        expect(await onboarding.sentMessages(['requestAISearchSettings', 'requestAdBlockingSettings'])).toEqual([]);
    });

    test.describe('Given the Top Sites picker is in steps', () => {
        const gmail = { id: 'gmail', url: 'https://mail.google.com', title: 'Gmail' };
        const youtube = { id: 'youtube', url: 'https://www.youtube.com', title: 'YouTube' };
        const netflix = { id: 'netflix', url: 'https://www.netflix.com', title: 'Netflix' };

        test('Existing favorites start unpicked, and Add leaves them out of the picks it sends', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withTopSitesPickerAnswer({ show: true, existingFavorites: ['https://www.youtube.com'] });
            await onboarding.goToStepBeforeTopSitesPicker();
            await page.getByRole('button', { name: 'Next' }).click();

            const youtubeSwitch = page.getByRole('switch', { name: 'YouTube', exact: true });
            await expect(youtubeSwitch).toBeEnabled();
            await expect(youtubeSwitch).toHaveAttribute('aria-checked', 'false');
            await onboarding.didFireStepCompleted({ id: 'customize', next: 'topSitesPicker' });

            await youtubeSwitch.click();
            await page.getByRole('switch', { name: 'Netflix', exact: true }).click();
            await page.getByRole('switch', { name: 'Gmail', exact: true }).click();
            await page.getByRole('button', { name: 'Add to Favorites' }).click();

            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            await onboarding.didAddFavorites([gmail, netflix]);
        });

        test('Picking only existing favorites moves on without adding favorites', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withTopSitesPickerAnswer({ show: true, existingFavorites: ['https://www.youtube.com'] });
            await onboarding.goToStepBeforeTopSitesPicker();
            await page.getByRole('button', { name: 'Next' }).click();
            await page.getByRole('switch', { name: 'YouTube', exact: true }).click();
            await page.getByRole('button', { name: 'Add to Favorites' }).click();

            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            await onboarding.didNotAddFavorites();
        });

        test('Skip moves on without adding favorites', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToTopSitesPicker();
            await page.getByRole('switch', { name: 'YouTube', exact: true }).click();
            await page.getByRole('button', { name: 'Skip' }).click();

            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            await onboarding.didFireStepCompleted({ id: 'topSitesPicker', next: 'addressBarMode' });
            await onboarding.didNotAddFavorites();
        });

        test('As the last step, Add finishes onboarding', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToTopSitesPicker({ steps: ['welcome', 'getStarted', 'customize', 'topSitesPicker'] });
            await page.getByRole('switch', { name: 'YouTube', exact: true }).click();
            await page.getByRole('button', { name: 'Add to Favorites' }).click();

            await onboarding.didAddFavorites([youtube]);
            await onboarding.didDismissToAddressBar();
        });

        test('Amazon points at the store for init.region', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToTopSitesPicker({ region: 'GB' });
            await page.getByRole('switch', { name: 'Amazon', exact: true }).click();
            await page.getByRole('button', { name: 'Add to Favorites' }).click();

            await onboarding.didAddFavorites([{ id: 'amazon', url: 'https://www.amazon.co.uk', title: 'Amazon' }]);
        });

        test('A no skips the picker and shrinks the counter', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withTopSitesPickerAnswer({ show: false });
            await onboarding.goToStepBeforeTopSitesPicker();
            await expect(page.getByText('1 of 3')).toBeVisible();
            await page.getByRole('button', { name: 'Next' }).click();

            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 1000 });
            await expect(page.getByText('2 of 2')).toBeVisible();
            await onboarding.didFireStepCompleted({ id: 'customize', next: 'addressBarMode' });
        });

        test('A no with nothing after the picker finishes onboarding', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withTopSitesPickerAnswer({ show: false });
            await onboarding.goToStepBeforeTopSitesPicker({ steps: ['welcome', 'getStarted', 'customize', 'topSitesPicker'] });
            await page.getByRole('button', { name: 'Next' }).click();

            await onboarding.didDismissToAddressBar();
        });

        test('No answer skips the picker after the timeout', async ({ page }, workerInfo) => {
            test.skip(workerInfo.project.name !== 'windows', 'holdRequests works on the Windows transport only');
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.holdRequests(['shouldShowTopSitesPicker']);
            await onboarding.goToStepBeforeTopSitesPicker();
            await page.getByRole('button', { name: 'Next' }).click();

            await page.getByRole('heading', { name: 'Want easy access to private AI Chat?' }).waitFor({ timeout: 4000 });
            await onboarding.didFireStepCompleted({ id: 'customize', next: 'addressBarMode' });
        });
    });

    test.describe('Given I am on the searchOrChat step', () => {
        test('Search is selected by default and a suggestion sends it as a search', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToSearchOrChat();
            await expect(page.getByRole('heading', { name: 'Ready to get started? Try a search or AI chat!' })).toBeVisible();
            await expect(page.getByRole('tab', { name: 'Search' })).toHaveAttribute('aria-selected', 'true');
            await expect(page.getByPlaceholder('Search Privately')).toBeFocused();
            await expect(page.getByRole('button', { name: 'Mighty ducks cast' })).toBeVisible();

            await page.getByRole('button', { name: 'How to say "duck" in spanish' }).click();
            await onboarding.didSubmitQuery({ mode: 'search', query: 'How to say "duck" in spanish', source: 'suggestion' });
        });

        test('Surprise me! sends an image search', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToSearchOrChat();
            await page.getByRole('button', { name: 'Surprise me!' }).click();
            await onboarding.didSubmitQuery({ mode: 'search', query: '!image baby ducklings', source: 'suggestion' });
        });

        test('Ask AI swaps the placeholder and suggestions, and Surprise me! sends a prompt', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToSearchOrChat();
            await page.getByRole('tab', { name: 'Ask AI' }).click();
            await expect(page.getByRole('tab', { name: 'Ask AI' })).toHaveAttribute('aria-selected', 'true');
            await expect(page.getByPlaceholder('Ask anything privately')).toBeVisible();
            await expect(page.getByRole('button', { name: 'Explain the stock market like I’m 10' })).toBeVisible();
            await expect(page.getByRole('button', { name: 'Plan a perfect day in London' })).toBeVisible();
            await expect(page.getByRole('button', { name: 'Mighty ducks cast' })).toHaveCount(0);

            await page.getByRole('button', { name: 'Surprise me!' }).click();
            await onboarding.didSubmitQuery({
                mode: 'duckAi',
                query: 'What are 10 fascinating facts across science, nature, and history?',
                source: 'suggestion',
            });
        });

        test('Enter submits the typed text in the selected mode, and blank text sends nothing', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToSearchOrChat();
            const input = page.getByRole('textbox');
            await expect(page.getByRole('button', { name: 'Submit' })).toBeDisabled();
            await input.fill('   ');
            await input.press('Enter');
            expect(await onboarding.mocks.outgoing({ names: ['submitQuery'] })).toHaveLength(0);

            await page.getByRole('tab', { name: 'Ask AI' }).click();
            await input.fill('  what is a duck?  ');
            await input.press('Enter');
            await onboarding.didSubmitQuery({ mode: 'duckAi', query: 'what is a duck?', source: 'typed' });
            await expect(page.getByRole('button', { name: 'Submit' })).toBeDisabled();
        });

        test.describe('In the segmented flow, native’s requestSearchOrChatMode answer picks the version', () => {
            /**
             * @param {OnboardingV4Page} onboarding
             * @param {unknown} answer
             */
            async function goToSegmentedSearchOrChat(onboarding, answer) {
                onboarding.withSearchOrChatModeAnswer(/** @type {any} */ (answer));
                await onboarding.goToGetStartedWithReasons({ blockAds: { steps: ['searchOrChat'] } });
                await onboarding.page.getByRole('button', { name: 'Let’s get started!' }).click();
                await onboarding.page.getByRole('textbox').waitFor({ timeout: 1000 });
            }

            test('search offers search alone', async ({ page }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await goToSegmentedSearchOrChat(onboarding, { mode: 'search' });
                await expect(page.getByRole('heading', { name: 'Now, try a private search!' })).toBeVisible();
                await expect(page.getByRole('tablist')).toHaveCount(0);
                await expect(page.getByPlaceholder('Search Privately')).toBeFocused();

                await page.getByRole('button', { name: 'What’s "duck" in 10 languages' }).click();
                await onboarding.didSubmitQuery({ mode: 'search', query: 'What’s "duck" in 10 languages', source: 'suggestion' });
            });

            test('both offers search and Duck.ai, starting on search', async ({ page }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await goToSegmentedSearchOrChat(onboarding, { mode: 'both' });
                await expect(page.getByRole('heading', { name: 'Ready to get started? Try a search or AI chat!' })).toBeVisible();
                await expect(page.getByRole('tab', { name: 'Search' })).toHaveAttribute('aria-selected', 'true');
                await expect(page.getByRole('tab', { name: 'Ask AI' })).toBeVisible();
            });

            test('duckAi offers Duck.ai alone, and suggestions send chats', async ({ page }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await goToSegmentedSearchOrChat(onboarding, { mode: 'duckAi' });
                await expect(page.getByRole('heading', { name: 'Now, try a private AI chat!' })).toBeVisible();
                await expect(page.getByRole('tablist')).toHaveCount(0);
                await expect(page.getByPlaceholder('Ask anything privately')).toBeFocused();
                await expect(page.getByRole('button', { name: 'Explain the stock market like I’m 10' })).toBeVisible();

                await page.getByRole('button', { name: 'Plan a perfect day in London' }).click();
                await onboarding.didSubmitQuery({ mode: 'duckAi', query: 'Plan a perfect day in London', source: 'suggestion' });
            });

            test('An answer it can’t read falls back to the search version', async ({ page }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                await goToSegmentedSearchOrChat(onboarding, { mode: 'chat' });
                await expect(page.getByRole('heading', { name: 'Now, try a private search!' })).toBeVisible();
                await expect(page.getByRole('tablist')).toHaveCount(0);
                await expect(page.getByPlaceholder('Search Privately')).toBeVisible();
            });
        });

        test('After Search Only on addressBarMode, it offers search alone', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToSearchOrChat({ searchOnly: true });
            await expect(page.getByRole('heading', { name: 'Now, try a private search!' })).toBeVisible();
            await expect(page.getByRole('tablist')).toHaveCount(0);
            await expect(page.getByRole('button', { name: 'What’s "duck" in 10 languages' })).toBeVisible();

            await page.getByRole('textbox').fill('ducks');
            await page.getByRole('button', { name: 'Submit' }).click();
            await onboarding.didSubmitQuery({ mode: 'search', query: 'ducks', source: 'typed' });
        });
    });

    test.describe('Given I am on the settings step with dock-instructions variant', () => {
        test('When I advance to the settings step, it sends row_shown for the first row', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
                exclude: ['makeDefaultSingle'],
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });

            await page.getByRole('button', { name: 'Let’s get started!' }).click();

            await onboarding.didFireTelemetryEvents([{ name: 'row_shown', value: 'dock-instructions' }]);
        });

        test('When I click Show Me How, it shows dock instructions overlay', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            await onboarding.showDockInstructions();

            await expect(page.getByText('Hold control and click the DuckDuckGo app icon')).toBeVisible();
            await expect(page.getByText('Options')).toBeVisible();
            await expect(page.getByText('Keep in Dock')).toBeVisible();
        });

        test('When I click Show Me How, it sends telemetryEvents', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            await onboarding.showDockInstructions();

            await onboarding.didFireTelemetryEvents([{ name: 'dock_instructions_shown' }]);
        });

        test('When I click Show Me How then Next, it sends row_shown for import', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            await onboarding.showDockInstructions();
            await onboarding.dismissDockInstructions();

            await onboarding.didFireTelemetryEvents([
                { name: 'dock_instructions_shown' },
                { name: 'row_completed', value: 'dock-instructions' },
                { name: 'row_shown', value: 'import' },
            ]);
        });

        test('When I skip dock-instructions, it sends row_shown for import', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            await onboarding.skippedCurrent();

            await onboarding.didFireTelemetryEvents([
                { name: 'row_skipped', value: 'dock-instructions' },
                { name: 'row_shown', value: 'import' },
            ]);
        });

        test('When I skip dock-instructions, it does not send dock_instructions_shown', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            await onboarding.skippedCurrent();
            await expect(page.getByRole('button', { name: 'Import' })).toBeVisible();

            await onboarding.didNotFireTelemetryEvent({ name: 'dock_instructions_shown' });
        });

        test('When I click Show Me How then Next, it advances to the next row', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            await onboarding.showDockInstructions();
            await onboarding.dismissDockInstructions();

            await expect(page.getByRole('button', { name: 'Import' })).toBeVisible();
        });

        test('When I skip dock-instructions, it advances to the next row', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            await onboarding.skippedCurrent();

            await expect(page.getByRole('button', { name: 'Import' })).toBeVisible();
        });
    });

    test.describe('Given I am on the import row', () => {
        test('When I skip import, it sends row_skipped', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            // Skip dock-instructions to get to import
            await onboarding.skippedCurrent();
            await expect(page.getByRole('button', { name: 'Import' })).toBeVisible();

            // Skip import
            await onboarding.skippedCurrent();

            await onboarding.didFireTelemetryEvents([
                { name: 'row_skipped', value: 'dock-instructions' },
                { name: 'row_shown', value: 'import' },
                { name: 'row_skipped', value: 'import' },
            ]);
        });

        test('When I accept import, it does not send row_skipped', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock-instructions', 'import'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            // Skip dock-instructions to get to import
            await onboarding.skippedCurrent();
            await expect(page.getByRole('button', { name: 'Import' })).toBeVisible();

            // Accept import
            await onboarding.importUserData();

            await onboarding.didNotFireTelemetryEvent({ name: 'row_skipped', value: 'import' });
        });
    });

    test.describe('Given I am on the settings step', () => {
        test('When I have choosen to add to dock/taskbar', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            // ▶️ Then I can add to dock/taskbar
            await onboarding.keepInTaskbar();
        });

        test('The primary button comes first on Windows and last on macOS', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            const isWindows = workerInfo.project.name === 'windows';
            const primary = await page.getByRole('button', { name: isWindows ? 'Pin to Taskbar' : 'Keep in Dock' }).boundingBox();
            const skip = await page.getByRole('button', { name: 'Skip' }).boundingBox();
            if (!primary || !skip) throw new Error('settings row buttons not rendered');
            if (isWindows) {
                expect(primary.x).toBeLessThan(skip.x);
            } else {
                expect(primary.x).toBeGreaterThan(skip.x);
            }
        });

        test('When I have skipped add to dock/taskbar', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            // And I have skipped that step
            await onboarding.skippedCurrent();

            // ▶️ Then I can add it afterwards
            await onboarding.keepInTaskbar();
        });

        test('When I choose to import bookmarks and passwords', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();

            // ▶️ Then I can import the data
            await onboarding.importUserData();
        });

        test('When I have skipped import on the customize step', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();

            // And I have skipped that step
            await onboarding.skippedCurrent();

            // ▶️ Then I can choose to import afterwards
            await onboarding.importUserData();
        });

        test('When the import step has failed on macOS', async ({ page }, workerInfo) => {
            test.skip(workerInfo.project.name !== 'macos');

            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withMockData({
                init: {
                    stepDefinitions: null,
                },
                requestImport: { enabled: false },
            });

            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });
            await onboarding.skippedCurrent();

            // ▶️ Then I can still see the import button
            await onboarding.importUserDataFailedGracefully();
        });
    });

    test.describe('Given native lists the theme row on the customize step', () => {
        test('When I pick colours and press Next, then the browser previews each one and keeps the last', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToThemeRow({ themeVariant: 'violet' });

            // ▶️ The row starts on the browser's colour, and the page takes on a colour only once I pick one
            await onboarding.themeIsSelected('Violet');
            await expect(page.locator('body')).not.toHaveAttribute('data-theme-variant');

            await page.getByRole('radio', { name: 'Green' }).click();
            await page.getByRole('radio', { name: 'Rose' }).click();
            await page.getByRole('radio', { name: 'Rose' }).click();
            await page.getByRole('button', { name: 'Next' }).click();

            // ▶️ Each new pick is sent once, and Next sends nothing more
            await onboarding.didSetThemeVariants(['green', 'rose']);
            await expect(page.locator('body')).toHaveAttribute('data-theme-variant', 'rose');
            await onboarding.didFireTelemetryEvents([
                { name: 'row_skipped', value: 'bookmarks' },
                { name: 'row_shown', value: 'session-restore' },
                { name: 'row_skipped', value: 'session-restore' },
                { name: 'row_shown', value: 'home-shortcut' },
                { name: 'row_skipped', value: 'home-shortcut' },
                { name: 'row_shown', value: 'theme' },
                { name: 'row_completed', value: 'theme' },
            ]);
        });

        test('When I pick a colour and then skip, then the browser goes back to its colour', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToThemeRow({ themeVariant: /** @type {any} */ ('teal') });

            // ▶️ A colour the page doesn't know starts the row on the default
            await onboarding.themeIsSelected('Default');

            await page.getByRole('radio', { name: 'Rose' }).click();
            await expect(page.locator('body')).toHaveAttribute('data-theme-variant', 'rose');
            await onboarding.skippedCurrent();

            await onboarding.didSetThemeVariants(['rose', 'default']);
            await expect(page.locator('body')).toHaveAttribute('data-theme-variant', 'default');
            await onboarding.didFireTelemetryEvents([
                { name: 'row_skipped', value: 'bookmarks' },
                { name: 'row_shown', value: 'session-restore' },
                { name: 'row_skipped', value: 'session-restore' },
                { name: 'row_shown', value: 'home-shortcut' },
                { name: 'row_skipped', value: 'home-shortcut' },
                { name: 'row_shown', value: 'theme' },
                { name: 'row_skipped', value: 'theme' },
            ]);
        });

        test('When I skip without picking, then nothing is sent', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.goToThemeRow({ themeVariant: 'green' });

            await onboarding.skippedCurrent();

            await onboarding.didSetThemeVariants([]);
        });

        test('When native sends the colour in a config update, then the row starts on it and Skip restores it', async ({
            page,
        }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: { customize: { rows: ['bookmarks', 'session-restore', 'home-shortcut', 'theme'] } },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });

            // ▶️ The colour arrives after init, as Windows sends it
            await onboarding.pushConfigUpdate({ stepDefinitions: { customize: { themeVariant: 'violet' } } });
            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();
            await onboarding.themeIsSelected('Violet');

            // ▶️ An update once the row shows doesn't move the colour Skip restores
            await page.getByRole('radio', { name: 'Rose' }).click();
            await onboarding.pushConfigUpdate({ stepDefinitions: { customize: { themeVariant: 'green' } } });
            await onboarding.skippedCurrent();

            await onboarding.didSetThemeVariants(['rose', 'violet']);
        });
    });

    test.describe('Given native lists a row this page does not know', () => {
        test('Then the page leaves it out and shows the rest', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: { customize: { rows: ['bookmarks', 'future-row', 'home-shortcut'] } },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });

            await onboarding.skippedCurrent();
            await onboarding.skippedCurrent();

            await onboarding.didFireTelemetryEvents([
                { name: 'row_skipped', value: 'bookmarks' },
                { name: 'row_shown', value: 'home-shortcut' },
                { name: 'row_skipped', value: 'home-shortcut' },
            ]);
        });
    });

    test.describe('Given I am on the customize step', () => {
        test('Then I can see additional information about the steps', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });
            await onboarding.hasAdditionalInformationV4();
        });

        test('When I choose to show the bookmarks bar', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });

            // ▶️ Then the bookmarks bar shows
            await onboarding.showBookmarksBar();
        });

        test('When I have skipped bookmarks on the customize step', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });
            await onboarding.skippedBookmarksBar();

            // ▶️ Then I can toggle it afterward
            await onboarding.canToggleBookmarksBar();
        });

        test('When I choose to restore previous session', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });
            await onboarding.skippedBookmarksBar();

            // ▶️ Then the restore session bar shows
            await onboarding.restoreSession();
        });

        test('When I have skipped restore session on the customize step', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });
            await onboarding.skippedBookmarksBar();
            await onboarding.skippedSessionRestore();

            // ▶️ Then I can toggle it afterward
            await onboarding.canToggleRestoreSession();
        });

        test('When I have choosen to show the home button', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });

            // skipped first 2
            await onboarding.skippedBookmarksBar();
            await onboarding.skippedSessionRestore();

            // ▶️ Then the home button bar shows
            await onboarding.showHomeButton();
        });

        test('When I have skipped home button', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'customize' });

            // skipped all
            await onboarding.skippedBookmarksBar();
            await onboarding.skippedSessionRestore();
            await onboarding.skippedShowHomeButton();

            // ▶️ Then I can toggle it afterward
            await onboarding.canToggleHomeButton();
        });

        test('I can start browsing', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'addressBarMode' });

            // ▶️ Then I can toggle it afterward
            await onboarding.startBrowsing();
        });

        test.describe('Given onConfigUpdate behavior', () => {
            test('When config update has reduced customize rows (no bookmarks), only those rows are shown', async ({
                page,
            }, workerInfo) => {
                const onboarding = OnboardingV4Page.create(page, workerInfo);
                onboarding.withInitData({
                    stepDefinitions: { systemSettings: { rows: ['dock', 'import', 'default-browser'] } },
                });
                await onboarding.reducedMotion();
                await onboarding.openPage({ env: 'app', page: 'customize' });
                // before push - default rows include bookmarks
                await page.getByRole('button', { name: 'Show Bookmarks Bar' }).waitFor({ timeout: 10000 });
                await expect(page.getByRole('button', { name: 'Show Bookmarks Bar' })).toBeVisible();
                // push config update removing bookmarks
                await onboarding.pushConfigUpdate({ stepDefinitions: { customize: { rows: ['session-restore', 'home-shortcut'] } } });
                // after push - bookmarks gone
                await page.getByRole('button', { name: 'Enable Session Restore' }).waitFor({ timeout: 10000 });
                await expect(page.getByRole('button', { name: 'Show Bookmarks Bar' })).not.toBeVisible();
                await expect(page.getByRole('button', { name: 'Enable Session Restore' })).toBeVisible();
            });
        });
    });

    test.describe('global error listeners', () => {
        test('reports uncaught errors via reportInitException', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app' });

            await page.evaluate(() => {
                setTimeout(() => {
                    throw new Error('test uncaught error');
                }, 0);
            });

            const calls = await onboarding.mocks.waitForCallCount({ method: 'reportInitException', count: 1 });
            expect(calls).toMatchObject([
                {
                    payload: {
                        context: 'specialPages',
                        featureName: 'onboarding',
                        method: 'reportInitException',
                        params: { message: '[uncaught] test uncaught error' },
                    },
                },
            ]);
        });

        test('reports unhandled rejections via reportInitException', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app' });

            await page.evaluate(() => {
                Promise.reject(new Error('test unhandled rejection'));
            });

            const calls = await onboarding.mocks.waitForCallCount({ method: 'reportInitException', count: 1 });
            expect(calls).toMatchObject([
                {
                    payload: {
                        context: 'specialPages',
                        featureName: 'onboarding',
                        method: 'reportInitException',
                        params: { message: '[unhandledrejection] test unhandled rejection' },
                    },
                },
            ]);
        });

        test('falls back to ErrorEvent.message when event.error is null', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app' });

            await page.evaluate(() => {
                window.dispatchEvent(new ErrorEvent('error', { message: 'Script error.', error: null }));
            });

            const calls = await onboarding.mocks.waitForCallCount({ method: 'reportInitException', count: 1 });
            expect(calls).toMatchObject([
                {
                    payload: {
                        params: { message: '[uncaught] Script error.' },
                    },
                },
            ]);
        });

        test("falls back to 'unknown error' when ErrorEvent has neither error nor message", async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app' });

            await page.evaluate(() => {
                window.dispatchEvent(new ErrorEvent('error', { error: null }));
            });

            const calls = await onboarding.mocks.waitForCallCount({ method: 'reportInitException', count: 1 });
            expect(calls).toMatchObject([
                {
                    payload: {
                        params: { message: '[uncaught] unknown error' },
                    },
                },
            ]);
        });

        test('stringifies a thrown non-Error value', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app' });

            await page.evaluate(() => {
                setTimeout(() => {
                    // eslint-disable-next-line no-throw-literal -- intentional: a non-Error throw surfaces via event.error
                    throw 'raw string';
                }, 0);
            });

            const calls = await onboarding.mocks.waitForCallCount({ method: 'reportInitException', count: 1 });
            expect(calls).toMatchObject([
                {
                    payload: {
                        params: { message: '[uncaught] raw string' },
                    },
                },
            ]);
        });

        test('reports primitive and nullish rejection reasons distinctly', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app' });

            await page.evaluate(() => {
                /* eslint-disable prefer-promise-reject-errors -- intentional: testing non-Error rejection reasons */
                setTimeout(() => Promise.reject(undefined), 0);
                setTimeout(() => Promise.reject(null), 0);
                setTimeout(() => Promise.reject(0), 0);
                /* eslint-enable prefer-promise-reject-errors */
            });

            const calls = await onboarding.mocks.waitForCallCount({ method: 'reportInitException', count: 3 });
            const messages = calls.map((c) => c.payload.params.message);
            expect(messages).toEqual(
                expect.arrayContaining(['[unhandledrejection] undefined', '[unhandledrejection] null', '[unhandledrejection] 0']),
            );
        });

        test('does not fire reportInitException during normal page load', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app' });

            await page.waitForTimeout(200);
            const calls = await onboarding.mocks.outgoing({ names: ['reportInitException'] });
            expect(calls).toHaveLength(0);
        });
    });

    test.describe('Chrome extension checkbox on getStarted step', () => {
        test('checkbox is NOT shown by default', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: null,
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });
            await expect(page.getByRole('checkbox', { name: 'Also install our Chrome search extension' })).not.toBeVisible();
        });

        test('checkbox IS shown when stepDefinitions include chrome-extension-install option', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    getStarted: {
                        options: ['chrome-extension-install'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });
            await expect(page.getByRole('checkbox', { name: 'Also install our Chrome search extension' })).toBeVisible();
        });

        test('advancing with checkbox checked sends requestChromeExtensionInstall', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    getStarted: {
                        options: ['chrome-extension-install'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });

            await page.getByRole('checkbox', { name: 'Also install our Chrome search extension' }).check();
            await page.getByRole('button', { name: 'Start Browser Setup' }).click();

            const calls = await onboarding.mocks.outgoing({ names: ['requestChromeExtensionInstall'] });
            expect(calls).toMatchObject([
                {
                    payload: {
                        context: 'specialPages',
                        featureName: 'onboarding',
                        method: 'requestChromeExtensionInstall',
                        params: {},
                    },
                },
            ]);
        });

        test('advancing with checkbox unchecked does NOT send requestChromeExtensionInstall', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    getStarted: {
                        options: ['chrome-extension-install'],
                    },
                },
            });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });

            await page.getByRole('button', { name: 'Start Browser Setup' }).click();

            const calls = await onboarding.mocks.outgoing({ names: ['requestChromeExtensionInstall'] });
            expect(calls).toHaveLength(0);
        });
    });

    test.describe('Windows installation checkboxes on getStarted step', () => {
        const extensionLabel = 'Install our extension to search privately in other browsers';
        const startupLabel = 'Open DuckDuckGo when your computer starts up';

        for (const showExtensions of [false, true]) {
            for (const showStartup of [false, true]) {
                test(`visibility and optional payload: extensions=${showExtensions}, startup=${showStartup}`, async ({
                    page,
                }, workerInfo) => {
                    const onboarding = OnboardingV4Page.create(page, workerInfo);
                    const options = [];
                    if (showExtensions) options.push('sideload-extensions');
                    if (showStartup) options.push('open-at-startup');
                    onboarding.withInitData({ stepDefinitions: { getStarted: { options } } });
                    await onboarding.reducedMotion();
                    await onboarding.openPage({ env: 'app', page: 'getStarted' });

                    const isWindows = workerInfo.project.name === 'windows';
                    const extensions = page.getByRole('checkbox', { name: extensionLabel });
                    const startup = page.getByRole('checkbox', { name: startupLabel });
                    if (showExtensions) {
                        await expect(extensions).toBeVisible();
                        await expect(extensions).not.toBeChecked();
                    } else {
                        await expect(extensions).not.toBeVisible();
                    }
                    if (showStartup) {
                        await expect(startup).toBeVisible();
                        await expect(startup).toBeChecked();
                    } else {
                        await expect(startup).not.toBeVisible();
                    }

                    await page.getByRole('button', { name: options.length ? 'Start Browser Setup' : 'Let’s get started!' }).click();
                    await expect(page.getByRole('heading', { name: 'Protections activated' })).toBeVisible();
                    const calls = await onboarding.mocks.outgoing({ names: ['setOnboardingInstallOptions'] });
                    expect(calls).toHaveLength(isWindows ? 1 : 0);
                    if (isWindows) {
                        expect(calls[0].payload.params).toEqual({
                            ...(showExtensions ? { sideloadExtensions: false } : {}),
                            ...(showStartup ? { openAtStartup: true } : {}),
                        });
                    }
                });
            }
        }

        test('missing native options keep both Windows controls hidden', async ({ page }, workerInfo) => {
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({ stepDefinitions: {} });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });
            await expect(page.getByRole('checkbox', { name: extensionLabel })).not.toBeVisible();
            await expect(page.getByRole('checkbox', { name: startupLabel })).not.toBeVisible();
        });

        for (const sideloadExtensions of [false, true]) {
            for (const openAtStartup of [false, true]) {
                test(`submits choices: extensions=${sideloadExtensions}, startup=${openAtStartup}`, async ({ page }, workerInfo) => {
                    test.skip(workerInfo.project.name !== 'windows', 'Installation choices are offered on Windows only');
                    const onboarding = OnboardingV4Page.create(page, workerInfo);
                    onboarding.withInitData({ stepDefinitions: { getStarted: { options: ['sideload-extensions', 'open-at-startup'] } } });
                    await onboarding.reducedMotion();
                    await onboarding.openPage({ env: 'app', page: 'getStarted' });

                    await page.getByRole('checkbox', { name: extensionLabel }).setChecked(sideloadExtensions);
                    await page.getByRole('checkbox', { name: startupLabel }).setChecked(openAtStartup);
                    expect(await onboarding.mocks.outgoing({ names: ['setOnboardingInstallOptions'] })).toHaveLength(0);
                    await page.getByRole('button', { name: 'Start Browser Setup' }).click();
                    await expect(page.getByRole('heading', { name: 'Protections activated' })).toBeVisible();

                    const calls = await onboarding.mocks.outgoing({ names: ['setOnboardingInstallOptions'] });
                    expect(calls).toHaveLength(1);
                    expect(calls[0].payload).toMatchObject({
                        context: 'specialPages',
                        featureName: 'onboarding',
                        method: 'setOnboardingInstallOptions',
                        params: { sideloadExtensions, openAtStartup },
                    });
                    const messages = await onboarding.mocks.outgoing({ names: ['setOnboardingInstallOptions', 'stepCompleted'] });
                    const choicesIndex = messages.findIndex((message) => message.payload.method === 'setOnboardingInstallOptions');
                    const completedIndex = messages.findIndex(
                        (message) => message.payload.method === 'stepCompleted' && message.payload.params.id === 'getStarted',
                    );
                    expect(choicesIndex).toBeGreaterThanOrEqual(0);
                    expect(completedIndex).toBeGreaterThan(choicesIndex);
                    expect(
                        await onboarding.mocks.outgoing({
                            names: ['requestChromeExtensionInstall', 'reportPageException', 'reportInitException'],
                        }),
                    ).toHaveLength(0);
                });
            }
        }

        test('choices can be toggled and submitted with the keyboard', async ({ page }, workerInfo) => {
            test.skip(workerInfo.project.name !== 'windows', 'Installation choices are offered on Windows only');
            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({ stepDefinitions: { getStarted: { options: ['sideload-extensions', 'open-at-startup'] } } });
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'getStarted' });

            const button = page.getByRole('button', { name: 'Start Browser Setup' });
            await button.focus();
            await page.keyboard.press('Tab');
            const startup = page.getByRole('checkbox', { name: startupLabel });
            await expect(startup).toBeFocused();
            await page.keyboard.press('Space');
            await expect(startup).not.toBeChecked();
            await page.keyboard.press('Tab');
            const extensions = page.getByRole('checkbox', { name: extensionLabel });
            await expect(extensions).toBeFocused();
            await page.keyboard.press('Space');
            await expect(extensions).toBeChecked();
            await button.focus();
            await page.keyboard.press('Enter');
            await expect(page.getByRole('heading', { name: 'Protections activated' })).toBeVisible();

            const calls = await onboarding.mocks.outgoing({ names: ['setOnboardingInstallOptions'] });
            expect(calls).toHaveLength(1);
            expect(calls[0].payload.params).toEqual({ sideloadExtensions: true, openAtStartup: false });
        });

        for (const colorScheme of /** @type {const} */ (['light', 'dark'])) {
            for (const height of [768, 500]) {
                test(`layout in ${colorScheme} mode at height ${height}`, async ({ page }, workerInfo) => {
                    test.skip(workerInfo.project.name !== 'windows', 'Installation choices are offered on Windows only');
                    const onboarding = OnboardingV4Page.create(page, workerInfo);
                    onboarding.withInitData({ stepDefinitions: { getStarted: { options: ['sideload-extensions', 'open-at-startup'] } } });
                    await page.emulateMedia({ colorScheme });
                    await page.setViewportSize({ width: 1024, height });
                    await onboarding.reducedMotion();
                    await onboarding.openPage({ env: 'app', page: 'getStarted' });

                    const button = page.getByRole('button', { name: 'Start Browser Setup' });
                    const extensions = page.getByRole('checkbox', { name: extensionLabel });
                    const startup = page.getByRole('checkbox', { name: startupLabel });
                    await expect(button).toBeInViewport();
                    await expect(extensions).toBeInViewport();
                    await expect(startup).toBeInViewport();
                    const buttonBox = await button.boundingBox();
                    const extensionBox = await extensions.boundingBox();
                    const startupBox = await startup.boundingBox();
                    expect(startupBox?.y).toBeGreaterThanOrEqual((buttonBox?.y ?? 0) + (buttonBox?.height ?? 0));
                    expect(extensionBox?.y).toBeGreaterThan((startupBox?.y ?? 0) + (startupBox?.height ?? 0));
                    await page.screenshot({ path: workerInfo.outputPath('install-options.png') });

                    await page.getByLabel('More information').hover();
                    await expect(page.getByRole('tooltip')).toHaveText(
                        'Set DuckDuckGo as your default search engine to search online without being tracked',
                    );
                    await expect(page.getByRole('tooltip')).toBeInViewport();
                });
            }
        }
    });

    test.describe('Given a settings update is in flight', () => {
        test('Then a control on another row cannot start a second update', async ({ page }, workerInfo) => {
            test.skip(workerInfo.project.name !== 'windows', 'holdRequests patches the Windows transport only');

            const onboarding = OnboardingV4Page.create(page, workerInfo);
            onboarding.withInitData({
                stepDefinitions: {
                    systemSettings: {
                        rows: ['dock', 'import'],
                    },
                },
            });
            // The native import window holds the request open for as long as the user needs.
            onboarding.holdRequests(['requestImport']);
            await onboarding.reducedMotion();
            await onboarding.openPage({ env: 'app', page: 'systemSettings' });

            // Skip the taskbar row. It keeps a live button, and the import row appears.
            await onboarding.skippedCurrent();
            const taskbar = page.getByRole('button', { name: 'Pin to Taskbar' });
            await taskbar.waitFor();

            await page.getByRole('button', { name: 'Import Now' }).click();
            await onboarding.mocks.waitForCallCount({ method: 'requestImport', count: 1 });

            // The reducer has no transition for a second action, so the click must not reach it.
            const names = ['reportInitException', 'reportPageException'];
            const before = await onboarding.mocks.outgoing({ names });
            await taskbar.click({ force: true });
            const after = await onboarding.mocks.outgoing({ names });
            expect(after).toHaveLength(before.length);

            await expect(taskbar).toBeDisabled();
        });
    });
});
