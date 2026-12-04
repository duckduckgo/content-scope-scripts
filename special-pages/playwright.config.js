/* global process */
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    projects: [
        {
            name: 'windows',
            testMatch: [
                'duckplayer.spec.js',
                'duckplayer-screenshots.spec.js',
                'onboarding.v4.spec.js',
                'special-error.spec.js',
                'special-error-screenshots.spec.js',
                'special-error-theme.spec.js',
                'set-as-default.spec.js',
            ],
            use: {
                ...devices['Desktop Edge'],
                injectName: 'windows',
                platform: 'windows',
            },
        },
        {
            name: 'integration',
            // prettier-ignore
            testMatch: [
                'favorites.spec.js',
                'freemium-pir-banner.spec.js',
                'subscription-winback-banner.spec.js',
                'new-tab.spec.js',
                'next-steps.spec.js',
                'next-steps-list.spec.js',
                'privacy-stats.spec.js',
                'rmf.spec.js',
                'update-notification.spec.js',
                'customizer.spec.js',
                'activity.spec.js',
                'history.spec.js',
                'history-selections.spec.js',
                'history-theme.spec.js',
                'history.screenshots.spec.js',
                'protections.spec.js',
                'protections.screenshots.spec.js',
                'omnibar.spec.js',
                'omnibar.persistence.spec.js',
                'omnibar-attachments.spec.js',
                'omnibar-paste.spec.js',
                'omnibar-screenshot.spec.js',
                'omnibar-usage-limits.spec.js',
                'omnibar-terms.spec.js',
                'omnibar-attachment-privacy.spec.js',
                'omnibar-launcher-promo.spec.js',
                'omnibar-suggested-prompts.spec.js',
                'omnibar-prompt-suggestions.spec.js',
                'omnibar-model-pick.spec.js',
            ],
            use: {
                ...devices['Desktop Chrome'],
                injectName: 'integration',
                platform: 'windows',
            },
        },
        {
            name: 'ntp-screenshots-light',
            testMatch: ['new-tab.screenshots.spec.js'],
            use: {
                ...devices['Desktop Chrome'],
                injectName: 'integration',
                platform: 'windows',
                colorScheme: 'light',
                viewport: { width: 1000, height: 1500 },
            },
        },
        {
            name: 'ntp-screenshots-dark',
            testMatch: ['new-tab.screenshots.spec.js'],
            use: {
                ...devices['Desktop Chrome'],
                injectName: 'integration',
                platform: 'windows',
                colorScheme: 'dark',
                viewport: { width: 1000, height: 1500 },
            },
        },
        {
            name: 'macos',
            testMatch: [
                'duckplayer.spec.js',
                'duckplayer-screenshots.spec.js',
                'errorpage.spec.js',
                'onboarding.v4.spec.js',
                'release-notes.spec.js',
                'special-error.spec.js',
                'special-error-screenshots.spec.js',
                'special-error-theme.spec.js',
            ],
            use: {
                ...devices['Desktop Safari'],
                injectName: 'apple',
                platform: 'macos',
            },
        },
        {
            name: 'onboarding-screenshots-windows-light',
            testMatch: ['onboarding.screenshots.spec.js'],
            use: {
                ...devices['Desktop Edge'],
                injectName: 'windows',
                platform: 'windows',
                colorScheme: 'light',
                viewport: { width: 1024, height: 768 },
            },
        },
        {
            name: 'onboarding-screenshots-windows-dark',
            testMatch: ['onboarding.screenshots.spec.js'],
            use: {
                ...devices['Desktop Edge'],
                injectName: 'windows',
                platform: 'windows',
                colorScheme: 'dark',
                viewport: { width: 1024, height: 768 },
            },
        },
        {
            name: 'onboarding-screenshots-macos-light',
            testMatch: ['onboarding.screenshots.spec.js'],
            use: {
                ...devices['Desktop Safari'],
                injectName: 'apple',
                platform: 'macos',
                colorScheme: 'light',
                viewport: { width: 1024, height: 768 },
            },
        },
        {
            name: 'onboarding-screenshots-macos-dark',
            testMatch: ['onboarding.screenshots.spec.js'],
            use: {
                ...devices['Desktop Safari'],
                injectName: 'apple',
                platform: 'macos',
                colorScheme: 'dark',
                viewport: { width: 1024, height: 768 },
            },
        },
        {
            name: 'android',
            testMatch: ['duckplayer.spec.js', 'duckplayer-screenshots.spec.js'],
            use: {
                ...devices['Galaxy S III'],
                injectName: 'android',
                platform: 'android',
            },
        },
        {
            name: 'android-landscape',
            testMatch: ['duckplayer-screenshots.spec.js', 'duckplayer-telemetry.spec.js'],
            use: {
                ...devices['Galaxy S III landscape'],
                injectName: 'android',
                platform: 'android',
            },
        },
        {
            name: 'ios',
            testMatch: [
                'duckplayer.spec.js',
                'duckplayer-screenshots.spec.js',
                'special-error.spec.js',
                'special-error-screenshots.spec.js',
                'special-error-theme.spec.js',
            ],
            use: {
                ...devices['iPhone 14'],
                injectName: 'apple',
                platform: 'ios',
            },
        },
    ],
    fullyParallel: !process.env.CI,
    /* Don't allow `.only` in CI */
    forbidOnly: Boolean(process.env.CI),
    /* Retry on CI only */
    retries: process.env.CI ? 2 : 0,
    /* Opt out of parallel tests on CI. */
    workers: process.env.CI ? 2 : undefined,
    /* Reporter to use. See https://playwright.dev/docs/test-reporters */
    reporter: 'html',
    // @ts-expect-error - Type 'undefined' is not assignable to type 'string'. process.env
    webServer: {
        command: process.env.PAGE ? `npm run watch -- --page ${process.env.PAGE}` : 'npm run serve',
        port: process.env.PAGE ? 8000 : 3210,
        reuseExistingServer: true,
        env: process.env,
    },
    use: {
        actionTimeout: 5000,
        trace: 'on-first-retry',
        video: { mode: 'on-first-retry' },
    },
});
