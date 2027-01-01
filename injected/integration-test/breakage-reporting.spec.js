import { test, expect } from '@playwright/test';
import { ResultsCollector } from './page-objects/results-collector.js';
import { readFileSync, readdirSync } from 'node:fs';

const HTML = '/breakage-reporting/index.html';
const CONFIG = './integration-test/test-pages/breakage-reporting/config/config.json';
const WEB_DETECTION_CONFIG = './integration-test/test-pages/web-detection/config/config.json';

/**
 * Breakage reports travel in a URL of limited length, and the native apps add their own parameters
 * to it, so the URL-encoded breakageData that C-S-S adds has a fixed budget.
 */
const BREAKAGE_DATA_BUDGET = 3000;

/** Every breakage-reporting and web-detection test page */
const BUDGET_TEST_PAGES = ['breakage-reporting', 'web-detection'].flatMap((dir) =>
    readdirSync(`./integration-test/test-pages/${dir}/pages`)
        .filter((file) => file.endsWith('.html'))
        .map((file) => `/${dir}/pages/${file}`),
);

/**
 * Remote config runs dozens of Web Detection detectors on every page, and data that grows with
 * their number has to stay within the budget too.
 */
const SYNTHETIC_DETECTOR_COUNT = 60;

/**
 * A config with every feature that adds to breakageData: Web Detection with its test detectors and
 * SYNTHETIC_DETECTOR_COUNT more that run on every page and never match, the bot and fraud
 * detectors, and detectorPerf.
 */
function buildBudgetConfig() {
    const config = JSON.parse(readFileSync(WEB_DETECTION_CONFIG, 'utf8'));
    config.features.webDetection.settings.detectors.budget = Object.fromEntries(
        Array.from({ length: SYNTHETIC_DETECTOR_COUNT }, (_, i) => [
            `synthetic_detector_with_a_long_id_${i}`,
            {
                match: { text: { pattern: `never on a test page ${i}` } },
                actions: { breakageReportData: {} },
                triggers: { auto: { state: 'enabled', when: { intervalMs: [100] } } },
            },
        ]),
    );
    config.features.webInterferenceDetection = JSON.parse(readFileSync(CONFIG, 'utf8')).features.webInterferenceDetection;
    config.features.webEvents = { state: 'enabled', hash: 'test', exceptions: [] };
    config.features.detectorPerf = { state: 'enabled', hash: 'test', exceptions: [], settings: {} };
    return config;
}

test.describe('Breakage Reporting Feature', () => {
    test('breakageData is undefined when no features add data', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
        // Disable features that add data to the breakage report.
        config.features.webInterferenceDetection.state = 'disabled';
        config.features.detectorPerf = { state: 'disabled' };
        await collector.load(HTML, config);

        const breakageFeature = new BreakageReportingSpec(page);
        await breakageFeature.navigate();

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [resultCall] = await collector.waitForMessage('breakageReportResult');

        const result = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (resultCall.payload);
        expect(result.params?.detectorData).toBeUndefined();
        expect(result.params?.breakageData).toBeUndefined();
    });

    test('collects basic metrics without detectors', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        await collector.load(HTML, CONFIG);

        const breakageFeature = new BreakageReportingSpec(page);
        await breakageFeature.navigate();

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [resultCall] = await collector.waitForMessage('breakageReportResult');

        const result = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (resultCall.payload);
        expect(result.params?.jsPerformance.length).toBe(1);
        expect(result.params?.jsPerformance[0]).toBeGreaterThan(0);
        expect(result.params?.referrer).toBe('http://localhost:3220/breakage-reporting/index.html');
    });

    test('detects no challenges on clean page', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        await collector.load(HTML, CONFIG);

        const breakageFeature = new BreakageReportingSpec(page);
        await breakageFeature.navigateToPage('/breakage-reporting/pages/no-challenge.html');

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [resultCall] = await collector.waitForMessage('breakageReportResult');

        const result = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (resultCall.payload);
        expect(result.params?.detectorData).toBeDefined();
        expect(result.params?.detectorData?.botDetection.detected).toBe(false);
        expect(result.params?.detectorData?.fraudDetection.detected).toBe(false);

        // Verify breakageData contains URL-encoded JSON with detectorData
        expect(result.params?.breakageData).toBeDefined();
        const decodedBreakageData = JSON.parse(decodeURIComponent(result.params?.breakageData));
        expect(decodedBreakageData.detectorData).toEqual(result.params?.detectorData);
    });

    test('detects Cloudflare challenge', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        await collector.load(HTML, CONFIG);

        const breakageFeature = new BreakageReportingSpec(page);
        await breakageFeature.navigateToPage('/breakage-reporting/pages/captcha-cloudflare.html');

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [resultCall] = await collector.waitForMessage('breakageReportResult');

        const result = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (resultCall.payload);
        expect(result.params?.detectorData).toBeDefined();
        expect(result.params?.detectorData?.botDetection.detected).toBe(true);
        expect(result.params?.detectorData?.botDetection.results.length).toBeGreaterThan(0);

        const cloudflareResult = result.params?.detectorData?.botDetection.results[0];
        expect(cloudflareResult.vendor).toBe('Cloudflare');
        expect(cloudflareResult.challengeType).toBe('cloudflare');
        expect(cloudflareResult.detected).toBe(true);
    });

    test('detects reCAPTCHA challenge', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        await collector.load(HTML, CONFIG);

        const breakageFeature = new BreakageReportingSpec(page);
        await breakageFeature.navigateToPage('/breakage-reporting/pages/captcha-recaptcha.html');

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [resultCall] = await collector.waitForMessage('breakageReportResult');

        const result = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (resultCall.payload);
        expect(result.params?.detectorData).toBeDefined();
        expect(result.params?.detectorData?.botDetection.detected).toBe(true);

        const recaptchaResult = result.params?.detectorData?.botDetection.results.find((r) => r.challengeType === 'recaptcha');
        expect(recaptchaResult).toBeDefined();
        expect(recaptchaResult.vendor).toBe('reCAPTCHA');
        expect(recaptchaResult.detected).toBe(true);
    });

    test('detects Fraud challenge (PerimeterX)', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        await collector.load(HTML, CONFIG);

        const breakageFeature = new BreakageReportingSpec(page);
        await breakageFeature.navigateToPage('/breakage-reporting/pages/fraud-px.html');

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [resultCall] = await collector.waitForMessage('breakageReportResult');

        const result = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (resultCall.payload);
        expect(result.params?.detectorData).toBeDefined();
        expect(result.params?.detectorData?.fraudDetection.detected).toBe(true);

        const fraudResult = result.params?.detectorData?.fraudDetection.results[0];
        expect(fraudResult.alertId).toBe('px');
    });

    test.describe('breakageData URL budget', () => {
        for (const pagePath of BUDGET_TEST_PAGES) {
            test(`stays within ${BREAKAGE_DATA_BUDGET} bytes on ${pagePath}`, async ({ page }, testInfo) => {
                const collector = ResultsCollector.create(page, testInfo.project.use);
                collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
                // Every timed detector run lasts at least 10ms, so detectorPerf lists as many detectors
                // as it can. Registered before the injected script, which captures performance.now at load.
                await page.addInitScript(() => {
                    const now = performance.now.bind(performance);
                    let skew = 0;
                    performance.now = () => now() + (skew += 10);
                });
                await collector.load('/web-detection/index.html', buildBudgetConfig());

                await page.evaluate((targetUrl) => {
                    window.location.href = targetUrl;
                }, pagePath);
                await page.waitForURL(`**${pagePath}`);

                await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
                const [resultCall] = await collector.waitForMessage('breakageReportResult');
                const result = /** @type {import("@duckduckgo/messaging").NotificationMessage} */ (resultCall.payload);
                const breakageData = String(result.params?.breakageData ?? '');

                expect(breakageData.length).toBeGreaterThan(0);
                expect(breakageData.length).toBeLessThanOrEqual(BREAKAGE_DATA_BUDGET);
            });
        }
    });
});

export class BreakageReportingSpec {
    /**
     * @param {import("@playwright/test").Page} page
     */
    constructor(page) {
        this.page = page;
    }

    async navigate() {
        await this.navigateToPage('/breakage-reporting/pages/ref.html');
    }

    async navigateToPage(url) {
        await this.page.evaluate((targetUrl) => {
            window.location.href = targetUrl;
        }, url);
        await this.page.waitForURL(`**${url}`);

        // Wait for first paint event to ensure we can get the performance metrics
        await this.page.evaluate(() => {
            const response = new Promise((resolve) => {
                const observer = new PerformanceObserver((list) => {
                    list.getEntries().forEach((entry) => {
                        if (entry.name === 'first-paint') {
                            observer.disconnect();
                            // @ts-expect-error - error TS2810: Expected 1 argument, but got 0. 'new Promise()' needs a JSDoc hint to produce a 'resolve' that can be called without arguments.
                            resolve();
                        }
                    });
                });

                observer.observe({ type: 'paint', buffered: true });
            });
            return response;
        });
    }
}
