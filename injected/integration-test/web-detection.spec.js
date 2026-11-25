import { test, expect } from '@playwright/test';
import { ResultsCollector } from './page-objects/results-collector.js';
import { readFileSync } from 'node:fs';

const CONFIG = './integration-test/test-pages/web-detection/config/config.json';

/**
 * Captcha detectors mirroring privacy-configuration/features/web-detection.json (the `captcha`
 * group) with the Windows conditionalChanges applied inline (auto trigger + per-provider
 * fireEvent), so this test exercises the same auto-run → fireEvent path the product ships.
 * Detection is element + visibility only (a *visible* challenge); keep selectors in sync with config.
 */
const CAPTCHA_DETECTORS = {
    recaptcha: {
        match: {
            element: { selector: ['.g-recaptcha', "iframe[src*='recaptcha']", "iframe[title*='recaptcha' i]"], visibility: 'visible' },
        },
        triggers: { auto: { state: 'enabled', when: { intervalMs: [100] } } },
        actions: { fireEvent: { type: 'captcha_recaptcha' } },
    },
    hcaptcha: {
        match: {
            element: { selector: ['.h-captcha', "iframe[src*='hcaptcha.com']", "iframe[title*='hcaptcha' i]"], visibility: 'visible' },
        },
        triggers: { auto: { state: 'enabled', when: { intervalMs: [100] } } },
        actions: { fireEvent: { type: 'captcha_hcaptcha' } },
    },
    turnstile: {
        // :not(#turnstile-wrapper) excludes the Cloudflare interstitial's own Turnstile wrapper, so an
        // interstitial is counted as `cloudflare`, not `turnstile`.
        match: {
            element: {
                selector: ['.cf-turnstile:not(#turnstile-wrapper)', '.cf-turnstile:not(#turnstile-wrapper) iframe'],
                visibility: 'visible',
            },
        },
        triggers: { auto: { state: 'enabled', when: { intervalMs: [100] } } },
        actions: { fireEvent: { type: 'captcha_turnstile' } },
    },
    cloudflare: {
        match: {
            element: {
                selector: [
                    '#challenge-form',
                    '#cf-wrapper',
                    '.cf-browser-verification',
                    '#challenge-running',
                    '#cf-challenge-running',
                    '#challenge-stage',
                ],
                visibility: 'visible',
            },
        },
        triggers: { auto: { state: 'enabled', when: { intervalMs: [100] } } },
        actions: { fireEvent: { type: 'captcha_cloudflare' } },
    },
    other: {
        match: {
            text: {
                pattern: [
                    'press (and|&) hold to (confirm|verify)',
                    'slide( right)? to (verify|complete)',
                    'complete the security check to (access|continue)',
                ],
            },
        },
        triggers: { auto: { state: 'enabled', when: { intervalMs: [100] } } },
        actions: { fireEvent: { type: 'captcha_other' } },
    },
};

/**
 * Adwall detectors using an `xpath` text condition to select only rendered text, so a pattern that
 * appears only inside a `<script>` body does not match. Not in the test-page config JSON because
 * those files are validated against the published privacy-configuration schema.
 */
const XPATH_DETECTORS = {
    rendered_text: {
        match: {
            text: {
                pattern: ['ad ?block(er)? detected'],
                xpath: '//body//text()[not(ancestor::script) and not(ancestor::style) and not(ancestor::template) and not(ancestor::noscript)]',
            },
        },
        actions: { breakageReportData: {} },
    },
};

/**
 * Auto detectors that keep their page reads across runs until the page changes (`readCacheMaxAgeMs: null`):
 * one reads an XPath selection from the document, and one reads the text of a shadow root. Each matches
 * only text the page adds after a run has kept its reads. Not in the test-page config JSON because
 * `readCacheMaxAgeMs` isn't in the published privacy-configuration schema yet.
 */
const READ_CACHE_DETECTORS = {
    page_text: {
        match: { text: { pattern: 'page text changed', xpath: '//body//text()[not(ancestor::script)]' } },
        triggers: { auto: { state: 'enabled', when: { intervalMs: [100, 200, 300] } } },
        actions: { breakageReportData: {} },
    },
    shadow_text: {
        match: {
            text: { pattern: 'shadow text changed', root: { only: { element: { selector: '#host' } }, using: 'shadowRoot' } },
        },
        triggers: { auto: { state: 'enabled', when: { intervalMs: [100, 200, 300] } } },
        actions: { breakageReportData: {} },
    },
};

/**
 * Helper class for web-detection tests.
 */
class WebDetectionTestHelper {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {ResultsCollector} collector
     */
    constructor(page, collector) {
        this.page = page;
        this.collector = collector;
    }

    /**
     * Navigate to a test page
     * @param {string} pagePath
     */
    async navigateTo(pagePath) {
        await this.page.evaluate((targetUrl) => {
            window.location.href = targetUrl;
        }, pagePath);
        await this.page.waitForURL(`**${pagePath}`);
    }

    /**
     * Run detectors via breakageReporting messaging and extract webDetection results.
     * WebDetection is invoked by breakageReporting via callFeatureMethod().
     * @returns {Promise<import('../src/features/web-detection/evaluate/breakage-entries.js').BreakageEntry[]>}
     */
    async runDetectors() {
        await this.collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        await this.collector.waitForMessage('breakageReportResult');
        const calls = await this.collector.outgoingMessages();

        const result = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (calls[0].payload);
        // webDetection results are in breakageData as URL-encoded JSON
        if (!result.params?.breakageData) {
            return [];
        }
        const breakageData = JSON.parse(decodeURIComponent(result.params.breakageData));
        return breakageData.webDetection || [];
    }

    /**
     * Get auto-run notifications from outgoing messages
     * @returns {Promise<Array<{detectorId: string, detected: boolean | 'error' | 'aborted', timestamp: number}>>}
     */
    async getAutoRunNotifications() {
        const calls = await this.collector.outgoingMessages();
        const autoRunNotifications = calls.filter((c) => {
            const payload = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (c.payload);
            return payload.method === 'webDetectionAutoRun';
        });

        return autoRunNotifications.map((m) => {
            const payload = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (m.payload);
            return {
                detectorId: payload.params?.detectorId || '',
                detected: payload.params?.match ?? false,
                timestamp: payload.params?.timestamp || 0,
            };
        });
    }

    /**
     * Set up collector for auto-run tests with fake timers
     * @param {import('@playwright/test').Page} page
     * @param {Record<string, any>} projectUse
     * @returns {Promise<{collector: ResultsCollector, helper: WebDetectionTestHelper}>}
     */
    static async setupAutoRunTest(page, projectUse) {
        const collector = ResultsCollector.create(page, projectUse);

        // Register mock response for debug notification
        collector.withMockResponse({
            webDetectionAutoRun: null,
        });

        await page.clock.install();
        await collector.load('/web-detection/index.html', CONFIG);
        const helper = new WebDetectionTestHelper(page, collector);

        return { collector, helper };
    }

    /**
     * Set up collector for fireEvent/webEvents tests with fake timers.
     * Extends the base CONFIG with webEvents feature and fireEvent action.
     *
     * @param {import('@playwright/test').Page} page
     * @param {Record<string, any>} projectUse
     * @param {(config: Record<string, any>) => void} [configModifier] - Optional mutation to apply to the config
     * @returns {Promise<{collector: ResultsCollector, helper: WebDetectionTestHelper}>}
     */
    static async setupFireEventTest(page, projectUse, configModifier) {
        const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
        config.features.webEvents = { state: 'enabled', hash: 'test', exceptions: [] };
        config.features.webDetection.settings.detectors.autorun.basic_auto.actions.fireEvent = { type: 'adwall' };
        if (configModifier) configModifier(config);

        const collector = ResultsCollector.create(page, projectUse);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null });
        await page.clock.install();
        await collector.load('/web-detection/index.html', config);
        const helper = new WebDetectionTestHelper(page, collector);

        return { collector, helper };
    }

    /**
     * Set up collector with the xpath adwall detector group installed.
     *
     * @param {import('@playwright/test').Page} page
     * @param {Record<string, any>} projectUse
     * @returns {Promise<{collector: ResultsCollector, helper: WebDetectionTestHelper}>}
     */
    static async setupXpathTest(page, projectUse) {
        const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
        config.features.webDetection.settings.detectors.xpath = XPATH_DETECTORS;

        const collector = ResultsCollector.create(page, projectUse);
        await collector.load('/web-detection/index.html', config);
        const helper = new WebDetectionTestHelper(page, collector);

        return { collector, helper };
    }

    /**
     * Set up collector with the read cache detector group installed, keeping page reads until the
     * page changes, with fake timers.
     *
     * @param {import('@playwright/test').Page} page
     * @param {Record<string, any>} projectUse
     * @returns {Promise<{collector: ResultsCollector, helper: WebDetectionTestHelper}>}
     */
    static async setupReadCacheTest(page, projectUse) {
        const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
        config.features.webDetection.settings.readCacheMaxAgeMs = null;
        config.features.webDetection.settings.detectors.read_cache = READ_CACHE_DETECTORS;

        const collector = ResultsCollector.create(page, projectUse);
        collector.withMockResponse({ webDetectionAutoRun: null });
        await page.clock.install();
        await collector.load('/web-detection/index.html', config);
        const helper = new WebDetectionTestHelper(page, collector);

        return { collector, helper };
    }

    /**
     * Set up collector for captcha detection tests: enables webEvents and installs the captcha
     * detector group (auto-run + per-provider fireEvent), with fake timers.
     *
     * @param {import('@playwright/test').Page} page
     * @param {Record<string, any>} projectUse
     * @returns {Promise<{collector: ResultsCollector, helper: WebDetectionTestHelper}>}
     */
    static async setupCaptchaTest(page, projectUse) {
        const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
        config.features.webEvents = { state: 'enabled', hash: 'test', exceptions: [] };
        config.features.webDetection.settings.detectors.captcha = CAPTCHA_DETECTORS;

        const collector = ResultsCollector.create(page, projectUse);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null });
        await page.clock.install();
        await collector.load('/web-detection/index.html', config);
        const helper = new WebDetectionTestHelper(page, collector);

        return { collector, helper };
    }

    /**
     * Get webEvent notifications from outgoing messages.
     * @returns {Promise<Array<{type: string, data?: Record<string, unknown>}>>}
     */
    async getWebEventNotifications() {
        const calls = await this.collector.outgoingMessages();
        return calls
            .filter((c) => {
                const payload = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (c.payload);
                return payload.method === 'webEvent';
            })
            .map((c) => {
                const payload = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (c.payload);
                return { type: payload.params?.type, data: payload.params?.data };
            });
    }
}

test.describe('WebDetection Feature', () => {
    test.describe('text pattern matching', () => {
        test('detects adblock message via text pattern', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/text-match.html');

            const results = await helper.runDetectors();

            // Should detect the adwall.generic_text detector
            const adwallResult = results.find((r) => r.detectorId === 'adwall.generic_text');
            expect(adwallResult).toBeDefined();
            expect(adwallResult?.detected).toBe(true);
        });

        test('does not match text pattern on clean page', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/no-detection.html');

            const results = await helper.runDetectors();

            // No detectors should match on a clean page
            expect(results.length).toBe(0);
        });
    });

    test.describe('text pattern matching with xpath', () => {
        test('does not match a pattern that only appears inside a script', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupXpathTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/xpath-script-only.html');

            const results = await helper.runDetectors();

            expect(results.find((r) => r.detectorId === 'xpath.rendered_text')).toBeUndefined();
            // The selector-based detector matches the same page - this is the false positive being avoided
            expect(results.find((r) => r.detectorId === 'adwall.generic_text')?.detected).toBe(true);
        });

        test('matches rendered text alongside a script containing the same pattern', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupXpathTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/xpath-rendered-text.html');

            const results = await helper.runDetectors();

            expect(results.find((r) => r.detectorId === 'xpath.rendered_text')?.detected).toBe(true);
        });

        test('does not match on a clean page', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupXpathTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/no-detection.html');

            const results = await helper.runDetectors();

            expect(results.length).toBe(0);
        });
    });

    test.describe('element presence matching', () => {
        test('detects paywall overlay via element selector', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/element-match.html');

            const results = await helper.runDetectors();

            // Should detect the adwall.paywall_element detector
            const paywallResult = results.find((r) => r.detectorId === 'adwall.paywall_element');
            expect(paywallResult).toBeDefined();
            expect(paywallResult?.detected).toBe(true);
        });
    });

    test.describe('combined matching (text AND element)', () => {
        test('detects when both text and element conditions match', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/combined-match.html');

            const results = await helper.runDetectors();

            // Should detect the combined.text_and_element detector
            const combinedResult = results.find((r) => r.detectorId === 'combined.text_and_element');
            expect(combinedResult).toBeDefined();
            expect(combinedResult?.detected).toBe(true);
        });

        test('does not match when only element is present (no matching text)', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            // element-match.html has .paywall-overlay but no "subscribe to continue" text
            await helper.navigateTo('/web-detection/pages/element-match.html');

            const results = await helper.runDetectors();

            // combined.text_and_element should NOT match (missing text condition)
            const combinedResult = results.find((r) => r.detectorId === 'combined.text_and_element');
            expect(combinedResult).toBeUndefined();
        });
    });

    test.describe('video detection', () => {
        test('detects video unavailable message', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/video-unavailable.html');

            const results = await helper.runDetectors();

            // Should detect the video.unavailable detector
            const videoResult = results.find((r) => r.detectorId === 'video.unavailable');
            expect(videoResult).toBeDefined();
            expect(videoResult?.detected).toBe(true);
        });
    });

    test.describe('multiple detectors matching', () => {
        test('returns all matching detectors', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/combined-match.html');

            const results = await helper.runDetectors();

            // combined-match.html should trigger multiple detectors:
            // - combined.text_and_element (has both text and .subscribe-modal)
            const detectorIds = results.map((r) => r.detectorId);
            expect(detectorIds).toContain('combined.text_and_element');
        });
    });

    test.describe('custom triggers and actions', () => {
        test('detector with disabled trigger does not run', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/trigger-disabled.html');

            const results = await helper.runDetectors();

            // trigger_disabled has triggers.breakageReport.state = "disabled"
            // so it should not appear in results even though the text matches
            const result = results.find((r) => r.detectorId === 'custom.trigger_disabled');
            expect(result).toBeUndefined();
        });

        test('detector without a breakageReportData item runs but does not report', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/action-disabled.html');

            const results = await helper.runDetectors();

            // action_disabled has no breakageReportData item,
            // so even though it matches, it won't be included in the results
            const result = results.find((r) => r.detectorId === 'custom.action_disabled');
            expect(result).toBeUndefined();
        });

        test('detector with state disabled does not run', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/detector-disabled.html');

            const results = await helper.runDetectors();

            // detector_disabled has state = "disabled" at the detector level
            // so it should not run at all
            const result = results.find((r) => r.detectorId === 'custom.detector_disabled');
            expect(result).toBeUndefined();
        });

        test('detector with domain runConditions does not run on non-matching domain', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);
            await collector.load('/web-detection/index.html', CONFIG);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/domain-restricted.html');

            const results = await helper.runDetectors();

            // domain_restricted has runConditions: { domain: "example.com" }
            // we're on localhost, so it should not run
            const result = results.find((r) => r.detectorId === 'custom.domain_restricted');
            expect(result).toBeUndefined();
        });

        test('detector with domain runConditions runs on matching domain', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);

            // Modify config to use localhost instead of example.com
            const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
            config.features.webDetection.settings.detectors.custom.domain_restricted.triggers.breakageReport.runConditions.domain =
                'localhost';
            await collector.load('/web-detection/index.html', config);
            const helper = new WebDetectionTestHelper(page, collector);
            await helper.navigateTo('/web-detection/pages/domain-restricted.html');

            const results = await helper.runDetectors();

            // Now that runConditions matches localhost, the detector should run
            const result = results.find((r) => r.detectorId === 'custom.domain_restricted');
            expect(result).toBeDefined();
            expect(result?.detected).toBe(true);
        });
    });

    test.describe('auto-run detectors', () => {
        test('detector runs automatically at configured intervals', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupAutoRunTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            // Fast-forward timers (intervals are 100ms and 300ms)
            await page.clock.fastForward(100);
            await page.clock.fastForward(200); // Now at 300ms total

            const notifications = await helper.getAutoRunNotifications();

            // autorun.basic_auto should have run at the configured intervals
            const basicAutoRuns = notifications.filter((n) => n.detectorId === 'autorun.basic_auto');
            expect(basicAutoRuns.length).toBeGreaterThanOrEqual(1);
            // All runs should detect the matching content
            for (const run of basicAutoRuns) {
                expect(run.detected).toBe(true);
            }
        });

        test('stops running once the detector is done', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupAutoRunTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/auto-run-delayed.html');

            // Fast-forward timers (content is added at 150ms)
            await page.clock.fastForward(100); // First run - no match yet
            await page.clock.fastForward(100); // Now at 200ms - content added, second run matches
            await page.clock.fastForward(100); // Now at 300ms - skipped, since `match` held and the detector is done

            const notifications = await helper.getAutoRunNotifications();

            // autorun.delayed_content should detect after content loads
            const delayedRuns = notifications.filter((n) => n.detectorId === 'autorun.delayed_content');
            expect(delayedRuns.length).toBeGreaterThanOrEqual(1);

            // Should have at least one successful detection (after content loads at 150ms)
            const successfulRuns = delayedRuns.filter((n) => n.detected === true);
            expect(successfulRuns.length).toBeGreaterThanOrEqual(1);
        });

        test('reads the page again after it changed, when page reads are kept across runs', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupReadCacheTest(page, testInfo.project.use);
            // A paused clock fires no timer until `runFor`, so the auto runs and the page's changes happen in
            // the order the test steps through, however long loading the page takes.
            await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
            await helper.navigateTo('/web-detection/pages/read-cache.html');

            const matched = async () =>
                (await helper.getAutoRunNotifications())
                    .filter((n) => n.detectorId.startsWith('read_cache.'))
                    .map((n) => `${n.detectorId}: ${n.detected}`);

            // `runFor` fires the page's timers and the auto runs in time order, where `fastForward` fires
            // each due timer once, in one jump. A run notifies when `match` held or failed, so there's
            // nothing before the page changes.
            await page.clock.runFor(100);
            expect(await matched()).toEqual([]);
            // The page's text changed at 150ms
            await page.clock.runFor(100);
            expect(await matched()).toEqual(['read_cache.page_text: true']);
            // Only the shadow root's text changed at 250ms
            await page.clock.runFor(100);
            expect(await matched()).toEqual(['read_cache.page_text: true', 'read_cache.shadow_text: true']);
        });

        test('disabled auto trigger does not run', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupAutoRunTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/auto-run-disabled.html');

            // Fast-forward past when detector would run
            await page.clock.fastForward(200);

            const notifications = await helper.getAutoRunNotifications();

            // autorun.auto_disabled should not run because state is disabled
            const autoDisabledRuns = notifications.filter((n) => n.detectorId === 'autorun.auto_disabled');
            expect(autoDisabledRuns.length).toBe(0);
        });

        test('multiple detectors with same interval are run at interval', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupAutoRunTest(page, testInfo.project.use);

            // Navigate to page with content matching multiple detectors
            await page.setContent(`
                <!DOCTYPE html>
                <html>
                <body>
                    <div>auto run test</div>
                    <div>first success test</div>
                </body>
                </html>
            `);

            // Both basic_auto and delayed_content have 100ms interval
            // They should be batched into a single timer at 100ms
            await page.clock.fastForward(100);

            const notifications = await helper.getAutoRunNotifications();

            // Both detectors should have run at the 100ms mark (batched together)
            const basicAutoRuns = notifications.filter((n) => n.detectorId === 'autorun.basic_auto');
            const delayedContentRuns = notifications.filter((n) => n.detectorId === 'autorun.delayed_content');

            expect(basicAutoRuns.length).toEqual(1);
            expect(delayedContentRuns.length).toEqual(1);

            // Both should have detected
            expect(basicAutoRuns[0].detected).toBe(true);
            expect(delayedContentRuns[0].detected).toBe(true);
        });

        test('configuration with auto trigger validates correctly', async ({ page }, testInfo) => {
            const collector = ResultsCollector.create(page, testInfo.project.use);

            // Verify config with auto trigger structure
            const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
            const autorunDetectors = config.features.webDetection.settings.detectors.autorun;
            expect(autorunDetectors).toBeDefined();
            expect(autorunDetectors.basic_auto.triggers.auto).toBeDefined();
            expect(autorunDetectors.basic_auto.triggers.auto.state).toBe('enabled');
            expect(autorunDetectors.basic_auto.triggers.auto.when).toBeDefined();
            expect(autorunDetectors.basic_auto.triggers.auto.when.intervalMs).toEqual([100, 300]);

            // Verify delayed_content detector exists
            expect(autorunDetectors.delayed_content).toBeDefined();
            expect(autorunDetectors.delayed_content.triggers.auto.when.intervalMs).toEqual([100, 200, 300]);

            // Load and verify no errors
            await collector.load('/web-detection/index.html', config);

            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));

            await page.goto(collector.page.url());
            await page.waitForTimeout(100);

            expect(errors.length).toBe(0);
        });
    });

    test.describe('fireEvent with webEvents feature state', () => {
        test('sends webEvent when webEvents feature is enabled and detector matches', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            await page.clock.fastForward(100);

            const webEvents = await helper.getWebEventNotifications();
            expect(webEvents.length).toBe(1);
            expect(webEvents[0].type).toBe('adwall');
        });

        test('does not send webEvent when webEvents feature is globally disabled', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                config.features.webEvents.state = 'disabled';
            });
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            await page.clock.fastForward(100);

            const webEvents = await helper.getWebEventNotifications();
            expect(webEvents.length).toBe(0);
        });

        test('does not send webEvent when the actions hold no fireEvent', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                delete config.features.webDetection.settings.detectors.autorun.basic_auto.actions.fireEvent;
            });
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            await page.clock.fastForward(100);

            const webEvents = await helper.getWebEventNotifications();
            expect(webEvents.length).toBe(0);
        });

        test('does not send webEvent when detector does not match', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use);
            // no-detection.html doesn't have "auto run test" text, so the detector won't match
            await helper.navigateTo('/web-detection/pages/no-detection.html');

            await page.clock.fastForward(100);

            const webEvents = await helper.getWebEventNotifications();
            expect(webEvents.length).toBe(0);
        });

        test('does not send webEvent when fireEvent is removed on this site via conditionalChanges', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                config.features.webDetection.settings.conditionalChanges = [
                    {
                        domain: 'localhost',
                        patchSettings: [{ op: 'remove', path: '/detectors/autorun/basic_auto/actions/fireEvent' }],
                    },
                ];
            });
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            await page.clock.fastForward(100);

            // Auto-run fires, but conditionalChanges removed fireEvent on localhost
            const webEvents = await helper.getWebEventNotifications();
            expect(webEvents.length).toBe(0);
        });

        test('sends webEvent when fireEvent is added on this site via conditionalChanges', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                // Start without fireEvent, and add it on localhost
                delete config.features.webDetection.settings.detectors.autorun.basic_auto.actions.fireEvent;
                config.features.webDetection.settings.conditionalChanges = [
                    {
                        domain: 'localhost',
                        patchSettings: [{ op: 'add', path: '/detectors/autorun/basic_auto/actions/fireEvent', value: { type: 'adwall' } }],
                    },
                ];
            });
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            await page.clock.fastForward(100);

            // conditionalChanges added fireEvent on localhost
            const webEvents = await helper.getWebEventNotifications();
            expect(webEvents.length).toBe(1);
            expect(webEvents[0].type).toBe('adwall');
        });

        test('does not send webEvent when webEvents is disabled on this site via additionalCheck', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                config.features.webEvents.settings = {
                    additionalCheck: 'enabled',
                    conditionalChanges: [
                        {
                            domain: 'localhost',
                            patchSettings: [{ op: 'replace', path: '/additionalCheck', value: 'disabled' }],
                        },
                    ],
                };
            });
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            await page.clock.fastForward(100);

            const webEvents = await helper.getWebEventNotifications();
            expect(webEvents.length).toBe(0);
        });

        test('sends webEvent when webEvents is enabled on this site via additionalCheck', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                config.features.webEvents.settings = {
                    additionalCheck: 'disabled',
                    conditionalChanges: [
                        {
                            domain: 'localhost',
                            patchSettings: [{ op: 'replace', path: '/additionalCheck', value: 'enabled' }],
                        },
                    ],
                };
            });
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            await page.clock.fastForward(100);

            const webEvents = await helper.getWebEventNotifications();
            expect(webEvents.length).toBe(1);
            expect(webEvents[0].type).toBe('adwall');
        });

        test('sends webEvent only once per detector once it is done', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                config.features.webDetection.settings.detectors.autorun.basic_auto.triggers.auto.when.intervalMs = [100, 200, 300];
            });
            await helper.navigateTo('/web-detection/pages/auto-run-basic.html');

            // Advance past all intervals
            await page.clock.fastForward(300);

            const webEvents = await helper.getWebEventNotifications();
            // `match` held, so the detector is done: only 1 webEvent despite 3 intervals
            expect(webEvents.length).toBe(1);
            expect(webEvents[0].type).toBe('adwall');
        });
    });

    test.describe('observe trigger', () => {
        /** Counts clicks on the page's heading, and is done after the second. */
        const CLICKS = {
            triggers: { breakageReport: { state: 'disabled' }, observe: { state: 'enabled', on: [{ event: 'click' }] } },
            actions: [
                {
                    define: {
                        'this.n': { if: { ref: 'this.n', is: { type: 'undefined' } }, then: 1, else: { sum: [{ ref: 'this.n' }, 1] } },
                    },
                },
                {
                    fireEvent: {
                        type: 'clicked',
                        data: {
                            n: { value: { ref: 'this.n' } },
                            tag: { value: { trigger: { event: 'click', field: 'target.tagName' }, using: { path: 'at', args: [0] } } },
                        },
                    },
                },
                { done: { ref: 'this.n', is: { gte: 2 } } },
            ],
        };

        test('runs a detector on each trusted click until it is done', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                config.features.webDetection.settings.detectors.observe = { clicks: CLICKS };
            });
            await helper.navigateTo('/web-detection/pages/no-detection.html');

            for (let i = 0; i < 3; i++) {
                await page.click('h1');
                await page.clock.runFor(10);
            }

            const clicked = (await helper.getWebEventNotifications()).filter((event) => event.type === 'clicked');
            expect(clicked).toEqual([
                { type: 'clicked', data: { n: 1, tag: 'H1' } },
                { type: 'clicked', data: { n: 2, tag: 'H1' } },
            ]);
        });

        test('ignores clicks a page script dispatches', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, testInfo.project.use, (config) => {
                config.features.webDetection.settings.detectors.observe = { clicks: CLICKS };
            });
            await helper.navigateTo('/web-detection/pages/no-detection.html');

            await page.evaluate(() => document.querySelector('h1')?.dispatchEvent(new MouseEvent('click', { bubbles: true })));
            await page.clock.runFor(10);

            const clicked = (await helper.getWebEventNotifications()).filter((event) => event.type === 'clicked');
            expect(clicked).toEqual([]);
        });
    });

    test.describe('wait', () => {
        /** Waits, from a `sync` run in the click listener, for the page to change in response to the click. */
        const RESPONDED = {
            triggers: {
                breakageReport: { state: 'disabled' },
                observe: { state: 'enabled', on: [{ event: 'click', sync: true, whenBusy: 'skip' }] },
            },
            actions: [
                {
                    define: {
                        change: {
                            wait: { mutation: { childList: true, subtree: true }, target: { api: 'document.body' }, timeoutMs: 500 },
                        },
                    },
                },
                { fireEvent: { type: 'responded', data: { changed: { value: { ref: 'change', is: { type: 'object' } } } } } },
            ],
        };

        /**
         * @param {import('@playwright/test').Page} page
         * @param {Record<string, any>} projectUse
         */
        async function setup(page, projectUse) {
            const { helper } = await WebDetectionTestHelper.setupFireEventTest(page, projectUse, (config) => {
                config.features.webDetection.settings.detectors.wait = { responded: RESPONDED };
            });
            await helper.navigateTo('/web-detection/pages/no-detection.html');
            return helper;
        }

        test('sees the change a page makes in its own click handler', async ({ page }, testInfo) => {
            const helper = await setup(page, testInfo.project.use);
            await page.evaluate(() => {
                document.querySelector('h1')?.addEventListener('click', () => document.body.append(document.createElement('p')));
            });
            await page.click('h1');
            const responded = (await helper.getWebEventNotifications()).filter((event) => event.type === 'responded');
            expect(responded).toEqual([{ type: 'responded', data: { changed: true } }]);
        });

        test('resumes with nothing at its timeout when the page does not change', async ({ page }, testInfo) => {
            const helper = await setup(page, testInfo.project.use);
            await page.click('h1');
            await page.clock.runFor(500);
            const responded = (await helper.getWebEventNotifications()).filter((event) => event.type === 'responded');
            expect(responded).toEqual([{ type: 'responded', data: { changed: false } }]);
        });
    });

    test.describe('captcha detection (per-provider events)', () => {
        /** @type {Array<[string, string]>} */
        const cases = [
            ['captcha-recaptcha.html', 'captcha_recaptcha'],
            ['captcha-hcaptcha.html', 'captcha_hcaptcha'],
            ['captcha-turnstile.html', 'captcha_turnstile'],
            ['captcha-cloudflare.html', 'captcha_cloudflare'],
            ['captcha-other.html', 'captcha_other'],
        ];

        for (const [pageName, expectedType] of cases) {
            test(`fires exactly ${expectedType} for a visible ${pageName}`, async ({ page }, testInfo) => {
                const { helper } = await WebDetectionTestHelper.setupCaptchaTest(page, testInfo.project.use);
                await helper.navigateTo(`/web-detection/pages/${pageName}`);

                await page.clock.fastForward(100);

                const events = await helper.getWebEventNotifications();
                // Exactly one event, of the expected provider — proves per-provider firing and no
                // cross-counting (e.g. the Turnstile widget must not also fire captcha_cloudflare).
                expect(events.map((e) => e.type)).toEqual([expectedType]);
            });
        }

        test('does not fire on a page without a captcha', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupCaptchaTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/no-detection.html');

            await page.clock.fastForward(100);

            expect(await helper.getWebEventNotifications()).toEqual([]);
        });

        test('does not fire for a hidden (display:none) captcha', async ({ page }, testInfo) => {
            const { helper } = await WebDetectionTestHelper.setupCaptchaTest(page, testInfo.project.use);
            await helper.navigateTo('/web-detection/pages/captcha-recaptcha-hidden.html');

            await page.clock.fastForward(100);

            expect(await helper.getWebEventNotifications()).toEqual([]);
        });
    });
});
