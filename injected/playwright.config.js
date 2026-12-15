/* global process */
import { defineConfig, devices } from '@playwright/test';

const TEST_PAGE_SERVER_PORT = 3220;
const TEST_PAGE_SERVER_BASE_URL = `http://localhost:${TEST_PAGE_SERVER_PORT}/`;

export default defineConfig({
    projects: [
        {
            name: 'windows',
            testMatch: [
                'integration-test/duckplayer.spec.js',
                'integration-test/duckplayer-remote-config.spec.js',
                'integration-test/harmful-apis.spec.js',
                'integration-test/windows-permissions.spec.js',
                'integration-test/ua-ch-brands.spec.js',
                'integration-test/broker-protection-tests/**/*.spec.js',
                'integration-test/breakage-reporting.spec.js',
                'integration-test/duck-ai-data-clearing.spec.js',
                'integration-test/duck-ai-chat-history.spec.js',
                'integration-test/web-detection.spec.js',
                'integration-test/web-detection-browser-reads.spec.js',
                'integration-test/detector-perf.spec.js',
                'integration-test/turnstile-detection.spec.js',
                'integration-test/web-events.spec.js',
                'integration-test/web-interference-detection-events.spec.js',
                'integration-test/page-type-signals.spec.js',
                'integration-test/page-context-root-selection.spec.js',
                'integration-test/chrome-webstore-patching.spec.js',
                'integration-test/selection-tools.spec.js',
                'integration-test/segment-skip.spec.js',
                'integration-test/admiral-stub.spec.js',
            ],
            use: { injectName: 'windows', platform: 'windows' },
        },
        {
            name: 'apple-isolated',
            testMatch: [
                'integration-test/context-menu.spec.js',
                'integration-test/duckplayer.spec.js',
                'integration-test/duckplayer-remote-config.spec.js',
                'integration-test/favicon.spec.js',
                'integration-test/page-observer.spec.js',
                'integration-test/hover.spec.js',
                'integration-test/tab-suspension.spec.js',
                'integration-test/chrome-webstore-patching-macos.spec.js',
                'integration-test/segment-skip.spec.js',
            ],
            use: { injectName: 'apple-isolated', platform: 'macos' },
        },
        {
            // macOS shows pages in WebKit, while the apple-isolated project above runs in Chromium.
            name: 'apple-isolated-webkit',
            testMatch: ['integration-test/selection-tools.spec.js'],
            use: { injectName: 'apple-isolated', platform: 'macos', browserName: 'webkit' },
        },
        {
            name: 'apple-broker-protection',
            testMatch: ['integration-test/broker-protection-tests/**/*.spec.js'],
            use: { injectName: 'apple-broker-protection', platform: 'macos' },
        },
        {
            name: 'apple',
            // prettier-ignore
            testMatch: [
                'integration-test/navigator-interface-insecure.js',
                'integration-test/webcompat.spec.js',
                'integration-test/message-bridge-apple.spec.js',
                'integration-test/tracker-protection.spec.js',
                'integration-test/web-detection-main-world.spec.js',
                'integration-test/admiral-stub.spec.js',
            ],
            use: { injectName: 'apple', platform: 'macos' },
        },
        {
            name: 'ios',
            testMatch: [
                'integration-test/browser-ui-lock.spec.js',
                'integration-test/duckplayer-mobile.spec.js',
                'integration-test/duckplayer-mobile-drawer.spec.js',
                'integration-test/duckplayer-native.spec.js',
                'integration-test/favicon.spec.js',
                'integration-test/site-permissions-policy.spec.js',
            ],
            use: { injectName: 'apple-isolated', platform: 'ios', ...devices['iPhone 13'] },
        },
        {
            name: 'ios-main-world',
            testMatch: [
                'integration-test/page-context-root-selection.spec.js',
                'integration-test/site-permissions.spec.js',
                'integration-test/text-selection.spec.js',
            ],
            use: { injectName: 'apple', platform: 'ios', ...devices['iPhone 13'] },
        },
        {
            name: 'android',
            testMatch: [
                'integration-test/browser-ui-lock.spec.js',
                'integration-test/duckplayer-mobile.spec.js',
                'integration-test/duckplayer-mobile-drawer.spec.js',
                'integration-test/web-compat-android.spec.js',
                'integration-test/message-bridge-android.spec.js',
                'integration-test/segment-skip.spec.js',
                'integration-test/admiral-stub.spec.js',
            ],
            use: { injectName: 'android', platform: 'android', ...devices['Galaxy S5'] },
        },
        {
            name: 'apple-page-translation',
            testMatch: ['integration-test/page-translation.spec.js'],
            use: { injectName: 'apple-page-translation', platform: 'ios', ...devices['iPhone 13'] },
        },
        {
            name: 'android-page-translation',
            testMatch: ['integration-test/page-translation.spec.js'],
            use: { injectName: 'android-page-translation', platform: 'android', ...devices['Galaxy S5'] },
        },
        {
            name: 'android-autofill-import',
            testMatch: ['integration-test/autofill-import.spec.js'],
            use: { injectName: 'android-autofill-import', platform: 'android', ...devices['Galaxy S5'] },
        },
        {
            name: 'chrome-mv3',
            testMatch: [
                'integration-test/remote-pages.spec.js',
                'integration-test/cookie.spec.js',
                'integration-test/device-enumeration.spec.js',
                'integration-test/fingerprint.spec.js',
                'integration-test/navigator-interface.spec.js',
                'integration-test/pages.spec.js',
                'integration-test/utils.spec.js',
                'integration-test/web-compat.spec.js',
                'integration-test/message-bridge-extension.spec.js',
            ],
            use: { injectName: 'chrome-mv3', platform: 'extension', ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            testMatch: 'integration-test/remote-pages.spec.js',
            use: { injectName: 'firefox', platform: 'extension', ...devices['Desktop Firefox'] },
        },
    ],
    timeout: 30 * 1000,
    expect: {
        /**
         * Maximum time expect() should wait for the condition to be met.
         * For example in `await expect(locator).toHaveText();`
         */
        timeout: 5000,
    },
    /* Run tests in files in parallel */
    fullyParallel: !process.env.CI,
    /* Don't allow `.only` in CI */
    forbidOnly: Boolean(process.env.CI),
    /* Retry on CI only */
    retries: process.env.CI ? 2 : 0,
    /* Opt out of parallel tests on CI. */
    workers: process.env.CI ? 2 : undefined,
    reporter: 'html',
    /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
    webServer: {
        reuseExistingServer: true,
        ignoreHTTPSErrors: true,
        command: 'npm run bundle-entry-points && npm run serve',
        port: TEST_PAGE_SERVER_PORT,
    },
    use: {
        /* Maximum time each action such as `click()` can take. Defaults to 0 (no limit). */
        actionTimeout: 1000,
        /* Base URL to use in actions like `await page.goto('/')`. */
        baseURL: TEST_PAGE_SERVER_BASE_URL,
        /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
        trace: 'on-first-retry',
        video: { mode: 'on-first-retry' },
    },
});
