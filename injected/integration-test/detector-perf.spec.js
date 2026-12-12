import { test, expect } from '@playwright/test';
import { ResultsCollector } from './page-objects/results-collector.js';
import { readFileSync } from 'node:fs';

const BASE_CONFIG = './integration-test/test-pages/web-detection/config/config.json';

/**
 * Build a config enabling detectorPerf alongside the detector-hosting features.
 * Reuses the web-detection test config (auto-run detectors and breakage-report
 * detectors) so both wrapped call paths are exercised.
 */
function buildConfig() {
    const config = JSON.parse(readFileSync(BASE_CONFIG, 'utf8'));
    config.features.webEvents = { state: 'enabled', hash: 'test', exceptions: [] };
    config.features.detectorPerf = {
        state: 'enabled',
        hash: 'test',
        exceptions: [],
        settings: {
            defaults: {
                singleRunThresholdsMs: [8, 16, 50, 150],
                totalPerPageThresholdsMs: [50, 100, 250],
            },
            combinedThresholdsMs: [100, 250, 500],
            detectorOverrides: {},
        },
    };
    // Empty interferenceTypes settings object: breakageReporting reads this via
    // getFeatureSetting and runs the bot/fraud utils with their defaults.
    config.features.webInterferenceDetection = {
        state: 'enabled',
        hash: 'test',
        exceptions: [],
        settings: { interferenceTypes: {} },
    };
    return config;
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {Record<string, any>} projectUse
 * @param {{ config?: any, msPerNowCall?: number, freezeNow?: boolean }} [options] - `config`
 *   replaces buildConfig(). `msPerNowCall` advances the fake clock's performance.now by this much
 *   on every call, so each timed detector run lasts at least that long. `freezeNow` stops
 *   performance.now, so each timed run lasts 0ms. Both must be registered before the injected
 *   script, which captures performance.now at load.
 */
async function setup(page, projectUse, { config = buildConfig(), msPerNowCall, freezeNow = false } = {}) {
    const collector = ResultsCollector.create(page, projectUse);
    collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
    await page.clock.install();
    if (msPerNowCall) {
        await page.addInitScript((step) => {
            const now = performance.now.bind(performance);
            let skew = 0;
            performance.now = () => now() + (skew += step);
        }, msPerNowCall);
    }
    if (freezeNow) {
        await page.addInitScript(() => {
            const frozen = performance.now();
            performance.now = () => frozen;
        });
    }
    await collector.load('/web-detection/index.html', config);
    return collector;
}

/**
 * Request a breakage report and parse its breakageData.
 * @param {ResultsCollector} collector
 * @param {number} [count] - the number of the report to return, counting from 1
 * @returns {Promise<Record<string, any>>}
 */
async function getBreakageData(collector, count = 1) {
    await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
    const reportCalls = await collector.waitForMessage('breakageReportResult', count);
    const params = /** @type {Record<string, any>} */ (reportCalls[count - 1].payload).params;
    if (params.breakageData === undefined) return {};
    return JSON.parse(decodeURIComponent(String(params.breakageData)));
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} pagePath
 */
async function navigateTo(page, pagePath) {
    await page.evaluate((targetUrl) => {
        window.location.href = targetUrl;
    }, pagePath);
    await page.waitForURL(`**${pagePath}`);
}

/**
 * Collect the detectorPerf event types sent through webEvents so far.
 * @param {ResultsCollector} collector
 * @returns {Promise<string[]>}
 */
async function getDetectorPerfEvents(collector) {
    const calls = await collector.outgoingMessages();
    return calls
        .map((c) => /** @type {import('../../messaging/index.js').NotificationMessage} */ (c.payload))
        .filter((payload) => payload.method === 'webEvent' && String(payload.params?.type).startsWith('detectorPerf_'))
        .map((payload) => String(payload.params?.type));
}

/**
 * Count completed automatic Web Detection runs.
 * @param {ResultsCollector} collector
 * @returns {Promise<number>}
 */
async function getWebDetectionAutoRunCount(collector) {
    const calls = await collector.outgoingMessages();
    return calls
        .map((c) => /** @type {import('../../messaging/index.js').NotificationMessage} */ (c.payload))
        .filter((payload) => payload.method === 'webDetectionAutoRun').length;
}

/**
 * Collect the data payloads of webEvents of one type sent so far.
 * @param {ResultsCollector} collector
 * @param {string} type
 * @returns {Promise<Record<string, unknown>[]>}
 */
async function getWebEventPayloads(collector, type) {
    const calls = await collector.outgoingMessages();
    return calls
        .map((c) => /** @type {import('../../messaging/index.js').NotificationMessage} */ (c.payload))
        .filter((payload) => payload.method === 'webEvent' && payload.params?.type === type)
        .map((payload) => /** @type {Record<string, unknown>} */ (payload.params?.data ?? {}));
}

test.describe('DetectorPerf Feature', () => {
    test('auto-run webDetection scans are timed and reported at occurrence, once per frame', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo.project.use);
        await navigateTo(page, '/web-detection/pages/auto-run-basic.html');

        // measured fires at feature init, before any detector runs
        expect(await getDetectorPerfEvents(collector)).toEqual(['detectorPerf_measured']);

        // Trigger the auto-run scans (configured at 100ms and 300ms intervals)
        await page.clock.fastForward(300);

        const events = await getDetectorPerfEvents(collector);
        // Events fire as they occur: no page-lifecycle trigger needed
        expect(events).toContain('detectorPerf_measured');
        // Config-driven detectors are attributed to their Web Detection group
        expect(events).toContain('detectorPerf_autorun_ran');

        // Trigger genuinely new detector runs (the auto-run intervals are
        // one-shot timeouts, so advancing the clock further runs nothing):
        // the breakage-report path re-runs the webDetection detectors, which
        // must not re-emit the already fired events
        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        await collector.waitForMessage('breakageReportResult');

        const eventsAfterMoreRuns = await getDetectorPerfEvents(collector);
        expect(eventsAfterMoreRuns).toContain('detectorPerf_autorun_ran');
        expect(eventsAfterMoreRuns).toContain('detectorPerf_adwall_ran');
        expect(eventsAfterMoreRuns).toContain('detectorPerf_video_ran');
        const counts = new Map();
        for (const type of eventsAfterMoreRuns) {
            counts.set(type, (counts.get(type) ?? 0) + 1);
        }
        for (const [type, count] of counts) {
            expect(count, `event ${type} must be emitted at most once per frame`).toBe(1);
        }
    });

    test('breakage reports retain on-demand detection data without timing those detectors', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo.project.use);
        await navigateTo(page, '/web-detection/pages/no-detection.html');

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [reportCall] = await collector.waitForMessage('breakageReportResult');
        const params = /** @type {Record<string, any>} */ (reportCall.payload).params;

        const events = await getDetectorPerfEvents(collector);
        expect(events).toContain('detectorPerf_measured');
        expect(events).toContain('detectorPerf_adwall_ran');
        expect(events).toContain('detectorPerf_video_ran');
        expect(events.filter((type) => type.includes('bot') || type.includes('fraud') || type.includes('youtube'))).toEqual([]);

        expect(params.detectorData?.botDetection).toBeDefined();
        expect(params.detectorData?.fraudDetection).toBeDefined();
    });

    test('failed webDetection runs emit failure telemetry and remain in breakage data', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
        const config = buildConfig();
        config.features.webDetection.settings.detectors.failureTest = {
            invalidSelector: {
                match: {
                    element: {
                        selector: '[',
                    },
                },
                actions: { breakageReportData: {} },
            },
        };
        await collector.load('/web-detection/index.html', config);
        await navigateTo(page, '/web-detection/pages/no-detection.html');

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [reportCall] = await collector.waitForMessage('breakageReportResult');
        const params = /** @type {Record<string, any>} */ (reportCall.payload).params;

        expect(await getDetectorPerfEvents(collector)).toContain('detectorPerf_failureTest_failed');
        const breakageData = JSON.parse(decodeURIComponent(String(params.breakageData)));
        expect(breakageData.webDetection).toContainEqual({
            detectorId: 'failureTest.invalidSelector',
            errors: { 'match.element': 'aborted' },
        });
    });

    test('breakage reports carry exact per-detector timing stats', async ({ page }, testInfo) => {
        // Every timed run lasts at least 10ms, and the raised cap lists every detector that ran,
        // so both reports list the same detectors
        const config = buildConfig();
        config.features.detectorPerf.settings.breakageReportMaxDetectors = 1000;
        const collector = await setup(page, testInfo.project.use, { config, msPerNowCall: 10 });
        await navigateTo(page, '/web-detection/pages/no-detection.html');

        const breakageData = await getBreakageData(collector);
        const perf = breakageData.detectorPerf;
        expect(perf).toBeDefined();
        expect(typeof perf.combinedTotalMs).toBe('number');
        expect(perf.detectorsRan).toBe(Object.keys(perf.detectors).length);
        // Config-driven detectors are keyed by exact config ID
        // (group.detectorId), never by a group label
        const keys = Object.keys(perf.detectors);
        expect(keys.filter((key) => /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(key)).length).toBeGreaterThan(0);
        expect(keys).not.toContain('adwall');
        expect(keys).not.toContain('video');

        // A second report must include the detector runs that just completed.
        // This guards the FIFO ordering between fire-and-forget record calls
        // and the immediately following getBreakageReportStats call.
        const secondPerf = (await getBreakageData(collector, 2)).detectorPerf;
        expect(Object.keys(secondPerf.detectors).sort()).toEqual([...keys].sort());
        for (const key of keys) {
            expect(secondPerf.detectors[key].runs, `${key} should include its second report run`).toBe(perf.detectors[key].runs + 1);
        }
    });

    test('breakage reports leave out detectors that ran for under 8ms in total', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo.project.use, { freezeNow: true });
        await navigateTo(page, '/web-detection/pages/no-detection.html');

        const perf = (await getBreakageData(collector)).detectorPerf;
        expect(perf.combinedTotalMs).toBe(0);
        expect(perf.detectorsRan).toBeGreaterThan(0);
        expect(perf.detectors).toEqual({});
    });

    test('breakage reports carry no detector timing when the cap is 0', async ({ page }, testInfo) => {
        const config = buildConfig();
        config.features.detectorPerf.settings.breakageReportMaxDetectors = 0;
        const collector = await setup(page, testInfo.project.use, { config, msPerNowCall: 10 });
        await navigateTo(page, '/web-detection/pages/no-detection.html');

        const breakageData = await getBreakageData(collector);
        expect(breakageData.detectorPerf).toBeUndefined();
    });

    test('measurement leaves no page-observable performance timeline entries', async ({ page }, testInfo) => {
        // No fake clock here: page.clock.install() suppresses performance.mark
        // entries from getEntriesByType, which would make this test pass
        // vacuously regardless of what the code does.
        const collector = ResultsCollector.create(page, testInfo.project.use);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
        await collector.load('/web-detection/index.html', buildConfig());
        await navigateTo(page, '/web-detection/pages/auto-run-basic.html');

        // Run detectors through both wrapped paths on real timers
        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        await collector.waitForMessage('breakageReportResult');
        // Confirm measurement actually happened before asserting its invisibility
        expect(await getDetectorPerfEvents(collector)).toContain('detectorPerf_adwall_ran');

        const timelineEntries = await page.evaluate(() => {
            return performance
                .getEntriesByType('mark')
                .concat(performance.getEntriesByType('measure'))
                .map((entry) => entry.name)
                .filter((name) => name.toLowerCase().includes('detector'));
        });
        // The shared feature framework unconditionally marks every feature's
        // init/load lifecycle (ContentFeature.callInit/callLoad) — that is
        // pre-existing, feature-agnostic behavior outside detectorPerf's
        // measurement path, acknowledged in the TD's web-observability notes.
        // The suffix-less variants are `performance.measure` entries, created
        // only under args.debug (which this harness enables) — production
        // pages see only the marks.
        const frameworkLifecycleEntry = /^detectorPerfCall(Init|Load)(Start|End)?$/;
        expect(timelineEntries.filter((name) => !frameworkLifecycleEntry.test(name))).toEqual([]);
        // Vacuity guard: the framework marks must be visible, proving the
        // timeline read above can actually observe marks in this world.
        expect(timelineEntries.length).toBeGreaterThan(0);
    });

    test('severe crossings fire immediately with exact config detector attribution', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
        const config = buildConfig();
        // Force one group's severe edge below any real run duration so a
        // real crossing is deterministic. No fake clock in this test: the
        // measured durations must be real for the edge to be crossed.
        config.features.detectorPerf.settings.defaults.totalPerPageThresholdsMs = [100000];
        config.features.detectorPerf.settings.combinedThresholdsMs = [100000];
        config.features.detectorPerf.settings.singleRunSevereThresholdMs = 0.0001;
        config.features.detectorPerf.settings.maxSeverePerPage = 50;
        config.features.detectorPerf.settings.detectorOverrides = {
            autorun: { singleRunThresholdsMs: [0.0001, 0.0002] },
        };
        await collector.load('/web-detection/index.html', config);
        await navigateTo(page, '/web-detection/pages/auto-run-basic.html');

        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        await collector.waitForMessage('breakageReportResult');

        // Severe events fire immediately: the page is never hidden in this test
        await expect
            .poll(async () => (await getWebEventPayloads(collector, 'detectorPerf_severe')).length, {
                message: 'expected at least one detectorPerf_severe event',
            })
            .toBeGreaterThan(0);

        const payloads = await getWebEventPayloads(collector, 'detectorPerf_severe');
        expect(new Set(payloads.map((data) => data.thresholdMs))).toEqual(new Set([0.0001, 0.0002]));
        for (const data of payloads) {
            expect(data.kind).toBe('single');
            expect([0.0001, 0.0002]).toContain(data.thresholdMs);
            // Exact config attribution: groupName.detectorId, not the group label
            expect(String(data.detector)).toMatch(/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/);
        }
    });

    test('debug builds broadcast live stats to the page as a JSON-string CustomEvent', async ({ page }, testInfo) => {
        // The harness loads with args.debug enabled, which is exactly the
        // configuration where test-page overlays consume this event.
        const collector = ResultsCollector.create(page, testInfo.project.use);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
        await collector.load('/web-detection/index.html', buildConfig());
        await navigateTo(page, '/web-detection/pages/no-detection.html');

        // Listen after navigation (the init broadcast is missed; run
        // broadcasts follow), then trigger detectors via the breakage flow.
        await page.evaluate(() => {
            // @ts-expect-error - test-only page global
            window.__debugStats = [];
            window.addEventListener('detectorPerfDebugStats', (event) => {
                // @ts-expect-error - test-only page global
                window.__debugStats.push(/** @type {CustomEvent} */ (event).detail);
            });
        });
        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        await collector.waitForMessage('breakageReportResult');

        await expect
            .poll(
                async () =>
                    // @ts-expect-error - test-only page global
                    await page.evaluate(() => window.__debugStats.length),
                { message: 'expected debug stats broadcasts on the page' },
            )
            .toBeGreaterThan(0);

        // @ts-expect-error - test-only page global
        const details = await page.evaluate(() => window.__debugStats);
        // Detail must be a JSON string: primitives cross isolated-world
        // boundaries, objects from an isolated world do not (Chromium).
        for (const detail of details) {
            expect(typeof detail).toBe('string');
        }
        const last = JSON.parse(details[details.length - 1]);
        expect(typeof last.combinedTotalMs).toBe('number');
        expect(Array.isArray(last.severe)).toBe(true);
        expect(last.lastRun).toEqual(
            expect.objectContaining({
                name: expect.any(String),
                attributed: expect.any(String),
                durationMs: expect.any(Number),
            }),
        );
        const detectorEntries = Object.entries(last.detectors);
        expect(detectorEntries.length).toBeGreaterThan(0);
        for (const [name, stats] of detectorEntries) {
            expect(name).toMatch(/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/);
            expect(stats.runs).toBeGreaterThanOrEqual(1);
        }
    });

    test('without the debug flag no stats broadcast reaches the page', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
        // Production configuration: the harness default of debug:true is
        // overridden. A production-env build cannot receive the harness's
        // development-env subscription pushes, so this test drives detectors
        // through the timer-based auto-run path instead of the breakage flow.
        collector.withUserPreferences({ debug: false });
        await page.clock.install();
        await collector.load('/web-detection/index.html', buildConfig());
        await navigateTo(page, '/web-detection/pages/auto-run-basic.html');

        await page.evaluate(() => {
            // @ts-expect-error - test-only page global
            window.__debugStats = [];
            window.addEventListener('detectorPerfDebugStats', (event) => {
                // @ts-expect-error - test-only page global
                window.__debugStats.push(/** @type {CustomEvent} */ (event).detail);
            });
        });
        // Trigger the auto-run scans (configured at 100ms and 300ms intervals)
        await page.clock.fastForward(300);

        // Detectors ran (recording is independent of the debug flag)…
        await expect
            .poll(async () => await getDetectorPerfEvents(collector), {
                message: 'expected webDetection to have run',
            })
            .toContain('detectorPerf_autorun_ran');
        // …but the page observed nothing.
        // @ts-expect-error - test-only page global
        expect(await page.evaluate(() => window.__debugStats)).toEqual([]);
    });

    test('emits only measured when the feature is enabled but no detector runs', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo.project.use);
        await navigateTo(page, '/web-detection/pages/no-detection.html');

        const events = await getDetectorPerfEvents(collector);
        expect(events).toEqual(['detectorPerf_measured']);
    });

    test('remains active when the user disables protections for the site', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
        collector.withUserUnprotectedDomains(['localhost']);
        await page.clock.install();
        await collector.load('/web-detection/index.html', buildConfig());
        await navigateTo(page, '/web-detection/pages/auto-run-basic.html');

        await page.clock.fastForward(300);

        const events = await getDetectorPerfEvents(collector);
        expect(events).toContain('detectorPerf_measured');
        expect(events).toContain('detectorPerf_autorun_ran');
    });

    test('stays inert when bundled but absent from remote config', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
        await page.clock.install();
        const config = buildConfig();
        delete config.features.detectorPerf;
        await collector.load('/web-detection/index.html', config);
        await navigateTo(page, '/web-detection/pages/auto-run-basic.html');

        await page.clock.fastForward(300);

        expect(await getDetectorPerfEvents(collector)).toEqual([]);
        expect(await getWebDetectionAutoRunCount(collector)).toBeGreaterThan(0);
    });

    test('emits nothing and is omitted from breakage reports when disabled', async ({ page }, testInfo) => {
        const collector = ResultsCollector.create(page, testInfo.project.use);
        collector.withMockResponse({ webDetectionAutoRun: null, webEvent: null, breakageReportResult: null });
        await page.clock.install();
        const config = buildConfig();
        config.features.detectorPerf.state = 'disabled';
        await collector.load('/web-detection/index.html', config);
        await navigateTo(page, '/web-detection/pages/auto-run-basic.html');

        await page.clock.fastForward(300);

        expect(await getDetectorPerfEvents(collector)).toEqual([]);
        expect(await getWebDetectionAutoRunCount(collector)).toBeGreaterThan(0);

        // Breakage reports must omit the detectorPerf key gracefully rather
        // than fail or carry an error placeholder
        await collector.simulateSubscriptionMessage('breakageReporting', 'getBreakageReportValues', {});
        const [reportCall] = await collector.waitForMessage('breakageReportResult');
        const params = /** @type {Record<string, any>} */ (reportCall.payload).params;
        if (params.breakageData !== undefined) {
            const breakageData = JSON.parse(decodeURIComponent(String(params.breakageData)));
            expect(breakageData.detectorPerf).toBeUndefined();
        }
    });
});
