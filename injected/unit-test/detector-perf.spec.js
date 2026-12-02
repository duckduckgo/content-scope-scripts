import { JSDOM } from 'jsdom';
import DetectorPerf, { getDetectorPerfEventTypes, parseThresholds, timeDetector } from '../src/features/detector-perf.js';

/**
 * Wait for fire-and-forget event dispatch (callFeatureMethod awaits the
 * target feature's readiness before invoking, so delivery is async).
 */
function settle() {
    return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('DetectorPerf', () => {
    /** @type {JSDOM} */
    let dom;
    let originalWindow;
    let originalDocument;

    beforeEach(() => {
        dom = new JSDOM('<html><body></body></html>', { url: 'https://example.com/page' });
        originalWindow = globalThis.window;
        originalDocument = globalThis.document;
        globalThis.window = dom.window;
        globalThis.document = dom.window.document;
    });

    afterEach(() => {
        globalThis.window = originalWindow;
        globalThis.document = originalDocument;
    });

    /**
     * @param {object} [featureSettings] - settings for the detectorPerf feature
     * @param {{ debug?: boolean, configured?: boolean }} [options]
     * @returns {{ feature: DetectorPerf, captured: string[], capturedEvents: Array<{type: string, data?: Record<string, unknown>}> }}
     */
    function createFeature(featureSettings = {}, { debug = false, configured = true } = {}) {
        /** @type {string[]} */
        const captured = [];
        /** @type {Array<{type: string, data?: Record<string, unknown>}>} */
        const capturedEvents = [];
        // Minimal stand-in for the webEvents feature as seen by callFeatureMethod.
        const webEventsStub = {
            _exposedMethods: ['fireEvent'],
            _ready: Promise.resolve({ status: 'ready' }),
            fireEvent({ type, data }) {
                captured.push(type);
                capturedEvents.push({ type, data });
            },
        };
        const args = {
            site: { domain: 'example.com', url: 'https://example.com/page' },
            platform: {},
            featureSettings: configured ? { detectorPerf: featureSettings } : {},
            bundledConfig: undefined,
            messagingContextName: 'test',
            debug,
        };
        // @ts-expect-error - stub features map for test
        const feature = new DetectorPerf('detectorPerf', undefined, { webEvents: webEventsStub }, args);
        feature.init();
        return { feature, captured, capturedEvents };
    }

    describe('parseThresholds', () => {
        const fallback = [10, 20];

        it('returns fallback for missing or non-array values', () => {
            expect(parseThresholds(undefined, fallback)).toEqual(fallback);
            expect(parseThresholds(null, fallback)).toEqual(fallback);
            expect(parseThresholds('nope', fallback)).toEqual(fallback);
            expect(parseThresholds({}, fallback)).toEqual(fallback);
        });

        it('returns fallback when no valid edges remain', () => {
            expect(parseThresholds([], fallback)).toEqual(fallback);
            expect(parseThresholds(['8', NaN, -5, 0, Infinity], fallback)).toEqual(fallback);
        });

        it('sorts, deduplicates and drops invalid entries', () => {
            expect(parseThresholds([50, 8, 8, '16', 16, -1], fallback)).toEqual([8, 16, 50]);
        });
    });

    describe('event contract', () => {
        it('enumerates every event emitted for the configured detector groups and thresholds', async () => {
            const settings = {
                defaults: {
                    singleRunThresholdsMs: [5],
                    totalPerPageThresholdsMs: [10],
                },
                combinedThresholdsMs: [20],
                dispatchThresholdsMs: [30],
                detectorOverrides: {
                    adwalls: { singleRunThresholdsMs: [7] },
                    captcha: { sliceThresholdsMs: [9] },
                },
            };
            const detectorGroups = ['adwalls', 'captcha'];
            const expected = [
                'detectorPerf_measured',
                'detectorPerf_severe',
                'detectorPerf_adwalls_ran',
                'detectorPerf_adwalls_failed',
                'detectorPerf_adwalls_over7ms',
                'detectorPerf_adwalls_total_over10ms',
                'detectorPerf_captcha_ran',
                'detectorPerf_captcha_failed',
                'detectorPerf_captcha_over5ms',
                'detectorPerf_captcha_total_over10ms',
                'detectorPerf_captcha_slice_over9ms',
                'detectorPerf_combined_over20ms',
                'detectorPerf_dispatch_over30ms',
            ];

            expect(getDetectorPerfEventTypes(settings, detectorGroups).sort()).toEqual(expected.sort());

            const { feature, captured } = createFeature(settings);
            for (const name of detectorGroups) {
                feature.record(name, 100, undefined, false, 1);
                feature.record(name, 100, undefined, true);
            }
            await settle();
            expect([...new Set(captured)].sort()).toEqual(expected.sort());
        });
    });

    describe('fire-at-occurrence event emission', () => {
        it('stays inert when bundled but absent from enabled remote config', async () => {
            const { feature, captured } = createFeature({}, { configured: false, debug: true });
            feature.record('adwalls', 100, 'adwalls.generic_en', true);
            await settle();

            expect(captured).toEqual([]);
            expect(feature.getStats()).toBeUndefined();
        });

        it('emits measured at init, before any detector runs', async () => {
            const { captured } = createFeature();
            await settle();
            expect(captured).toEqual(['detectorPerf_measured']);
        });

        it('emits failed at most once per frame while retaining timing events', async () => {
            const { feature, captured } = createFeature();
            feature.record('captcha', 10, 'captcha.recaptcha', true);
            feature.record('captcha', 20, 'captcha.hcaptcha', true);
            await settle();

            expect(captured).toContain('detectorPerf_captcha_ran');
            expect(captured).toContain('detectorPerf_captcha_over8ms');
            expect(captured.filter((type) => type === 'detectorPerf_captcha_failed').length).toBe(1);
        });

        it('does not emit measured in subframes (iframes must not inflate the page denominator)', async () => {
            const iframe = dom.window.document.createElement('iframe');
            dom.window.document.body.appendChild(iframe);
            globalThis.window = iframe.contentWindow;
            const { captured } = createFeature();
            await settle();
            expect(captured).toEqual([]);
        });

        it('emits ran and every crossed single-run edge as runs happen', async () => {
            const { feature, captured } = createFeature();
            feature.record('bot', 5);
            await settle();
            expect(captured).toContain('detectorPerf_bot_ran');
            expect(captured).not.toContain('detectorPerf_bot_over8ms');

            feature.record('bot', 40);
            await settle();
            // worst run 40ms crosses 8 and 16, not 50 or 150 (default edges)
            expect(captured).toContain('detectorPerf_bot_over8ms');
            expect(captured).toContain('detectorPerf_bot_over16ms');
            expect(captured).not.toContain('detectorPerf_bot_over50ms');
            expect(captured).not.toContain('detectorPerf_bot_over150ms');
        });

        it('emits total-per-frame edges as the sum of runs crosses them', async () => {
            const { feature, captured } = createFeature();
            // three runs of 30ms: worst 30, total 90
            feature.record('adwalls', 30);
            feature.record('adwalls', 30);
            await settle();
            expect(captured).toContain('detectorPerf_adwalls_total_over50ms');

            feature.record('adwalls', 30);
            await settle();
            expect(captured).not.toContain('detectorPerf_adwalls_total_over100ms');
        });

        it('sums combined total across detectors', async () => {
            const { feature, captured } = createFeature();
            feature.record('bot', 60);
            await settle();
            expect(captured).not.toContain('detectorPerf_combined_over100ms');

            feature.record('fraud', 60);
            await settle();
            // combined 120ms crosses the 100 edge, not 250 (default edges)
            expect(captured).toContain('detectorPerf_combined_over100ms');
            expect(captured).not.toContain('detectorPerf_combined_over250ms');
        });

        it('does not cross an edge on an exact-equal duration', async () => {
            const { feature, captured } = createFeature();
            feature.record('bot', 16);
            await settle();
            expect(captured).toContain('detectorPerf_bot_over8ms');
            expect(captured).not.toContain('detectorPerf_bot_over16ms');
        });
    });

    describe('at-most-once emission per frame', () => {
        it('does not re-emit already crossed edges on later runs', async () => {
            const { feature, captured } = createFeature();
            feature.record('bot', 40);
            await settle();
            const afterFirst = [...captured];
            // 9ms re-crosses the 8ms single-run edge without newly crossing
            // any total edge: nothing may be re-emitted
            feature.record('bot', 9);
            await settle();
            expect(captured).toEqual(afterFirst);
        });

        it('emits only newly crossed edges and newly ran detectors', async () => {
            const { feature, captured } = createFeature();
            feature.record('bot', 20);
            await settle();
            expect(captured).toContain('detectorPerf_bot_over16ms');
            expect(captured).not.toContain('detectorPerf_bot_over50ms');

            feature.record('bot', 60);
            feature.record('fraud', 10);
            await settle();
            expect(captured).toContain('detectorPerf_bot_over50ms');
            expect(captured).toContain('detectorPerf_fraud_ran');
            expect(captured.filter((type) => type === 'detectorPerf_bot_over16ms').length).toBe(1);
            expect(captured.filter((type) => type === 'detectorPerf_bot_ran').length).toBe(1);
            expect(captured.filter((type) => type === 'detectorPerf_measured').length).toBe(1);
        });
    });

    describe('config parsing', () => {
        it('uses configured threshold edges', async () => {
            const { feature, captured } = createFeature({
                defaults: {
                    singleRunThresholdsMs: [5],
                    totalPerPageThresholdsMs: [5],
                },
                combinedThresholdsMs: [5],
            });
            feature.record('bot', 10);
            await settle();
            expect(captured).toContain('detectorPerf_bot_over5ms');
            expect(captured).toContain('detectorPerf_bot_total_over5ms');
            expect(captured).toContain('detectorPerf_combined_over5ms');
        });

        it('falls back to defaults when settings are malformed', async () => {
            const { feature, captured } = createFeature({
                defaults: {
                    singleRunThresholdsMs: 'not-an-array',
                    totalPerPageThresholdsMs: [-1, 'x'],
                },
                combinedThresholdsMs: null,
            });
            feature.record('bot', 40);
            await settle();
            expect(captured).toContain('detectorPerf_bot_over16ms');
            expect(captured).not.toContain('detectorPerf_bot_over50ms');
        });

        it('applies per-group overrides only to the named group', async () => {
            const { feature, captured } = createFeature({
                detectorOverrides: {
                    bot: { singleRunThresholdsMs: [100] },
                },
            });
            feature.record('bot', 40);
            feature.record('fraud', 40);
            await settle();
            // bot uses the override (100ms edge, not crossed)
            expect(captured).not.toContain('detectorPerf_bot_over8ms');
            expect(captured).not.toContain('detectorPerf_bot_over100ms');
            // fraud keeps defaults
            expect(captured).toContain('detectorPerf_fraud_over16ms');
        });
    });

    describe('severe immediate events', () => {
        /**
         * @param {Array<{type: string, data?: Record<string, unknown>}>} capturedEvents
         * @returns {Array<Record<string, unknown> | undefined>}
         */
        function severePayloads(capturedEvents) {
            return capturedEvents.filter((event) => event.type === 'detectorPerf_severe').map((event) => event.data);
        }

        it('fires when a run crosses the highest single-run edge', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('bot', 200);
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([{ kind: 'single', detector: 'bot', thresholdMs: 150 }]);
        });

        it('does not fire below the highest edge', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('bot', 60); // crosses 50, not 150
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([]);
        });

        it('fires every crossed single-run edge at or above the configured cutoff', async () => {
            const { feature, capturedEvents } = createFeature({
                defaults: {
                    singleRunThresholdsMs: [8, 16, 50, 150],
                    totalPerPageThresholdsMs: [10000],
                },
                combinedThresholdsMs: [10000],
                singleRunSevereThresholdMs: 16,
            });
            feature.record('adwalls', 200, 'adwalls.generic_en');
            feature.record('adwalls', 300, 'adwalls.generic_en');
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([
                { kind: 'single', detector: 'adwalls.generic_en', thresholdMs: 150 },
                { kind: 'single', detector: 'adwalls.generic_en', thresholdMs: 50 },
                { kind: 'single', detector: 'adwalls.generic_en', thresholdMs: 16 },
            ]);
        });

        it('fires every crossed total edge at or above the configured cutoff against the group', async () => {
            const { feature, capturedEvents } = createFeature({
                defaults: {
                    singleRunThresholdsMs: [10000],
                    totalPerPageThresholdsMs: [50, 100, 250],
                },
                combinedThresholdsMs: [10000],
                totalPerPageSevereThresholdMs: 100,
            });
            feature.record('adwalls', 300, 'adwalls.generic_en');
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([
                { kind: 'total', detector: 'adwalls', thresholdMs: 250 },
                { kind: 'total', detector: 'adwalls', thresholdMs: 100 },
            ]);
        });

        it('fires every crossed combined edge at or above the configured cutoff', async () => {
            const { feature, capturedEvents } = createFeature({
                defaults: {
                    singleRunThresholdsMs: [10000],
                    totalPerPageThresholdsMs: [10000],
                },
                combinedThresholdsMs: [50, 100, 250],
                combinedSevereThresholdMs: 100,
            });
            feature.record('adwalls', 300, 'adwalls.generic_en');
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([
                { kind: 'combined', detector: 'combined', thresholdMs: 250 },
                { kind: 'combined', detector: 'combined', thresholdMs: 100 },
            ]);
        });

        it('emits the highest severe edges first when the per-frame cap is reached', async () => {
            const { feature, capturedEvents } = createFeature({
                defaults: {
                    singleRunThresholdsMs: [8, 16, 50, 150],
                    totalPerPageThresholdsMs: [10000],
                },
                combinedThresholdsMs: [10000],
                singleRunSevereThresholdMs: 16,
                maxSeverePerPage: 2,
            });
            feature.record('bot', 200);
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([
                { kind: 'single', detector: 'bot', thresholdMs: 150 },
                { kind: 'single', detector: 'bot', thresholdMs: 50 },
            ]);
        });

        it('falls back to the highest edge when severe cutoffs are invalid', async () => {
            const { feature, capturedEvents } = createFeature({
                singleRunSevereThresholdMs: -1,
                totalPerPageSevereThresholdMs: 'invalid',
            });
            feature.record('bot', 200);
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([{ kind: 'single', detector: 'bot', thresholdMs: 150 }]);
        });

        it('falls back to the highest combined edge when its severe cutoff is invalid', async () => {
            const { feature, capturedEvents } = createFeature({
                defaults: {
                    singleRunThresholdsMs: [10000],
                    totalPerPageThresholdsMs: [10000],
                },
                combinedThresholdsMs: [100, 250, 500],
                combinedSevereThresholdMs: 'invalid',
            });
            feature.record('bot', 600);
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([{ kind: 'combined', detector: 'combined', thresholdMs: 500 }]);
        });

        it('attributes config-driven detectors via the detail argument', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('adwalls', 200, 'adwalls.generic_en');
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([{ kind: 'single', detector: 'adwalls.generic_en', thresholdMs: 150 }]);
        });

        it('falls back to the group when the detail is invalid', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('adwalls', 200, 'bad detail!');
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([{ kind: 'single', detector: 'adwalls', thresholdMs: 150 }]);
        });

        it('fires at most once per frame per detector, kind and threshold', async () => {
            // Pin total/combined edges high so only single-run severes fire here
            const { feature, capturedEvents } = createFeature({
                defaults: {
                    singleRunThresholdsMs: [8, 16, 50, 150],
                    totalPerPageThresholdsMs: [10000],
                },
                combinedThresholdsMs: [10000],
            });
            feature.record('bot', 200);
            feature.record('bot', 300);
            feature.record('fraud', 200);
            await settle();
            const severe = capturedEvents.filter((event) => event.type === 'detectorPerf_severe');
            expect(severe.map((event) => event.data?.detector).sort()).toEqual(['bot', 'fraud']);
        });

        it('fires for accumulated per-frame totals against the detector group', async () => {
            const { feature, capturedEvents } = createFeature();
            // three 90ms runs: no single run crosses 150, but the total crosses 250
            feature.record('adwalls', 90, 'adwalls.generic_en');
            feature.record('adwalls', 90, 'adwalls.generic_de');
            feature.record('adwalls', 90, 'adwalls.admiral');
            await settle();
            // totals cannot attribute an exact ID: the accumulator pools the group
            expect(severePayloads(capturedEvents)).toEqual([{ kind: 'total', detector: 'adwalls', thresholdMs: 250 }]);
        });

        it('keeps accumulated totals independent between detector groups', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('adwalls', 140, 'adwalls.generic_en');
            feature.record('captcha', 140, 'captcha.recaptcha');
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([]);
        });

        it('fires for the combined total across detector groups', async () => {
            const { feature, capturedEvents } = createFeature({ combinedThresholdsMs: [400] });
            feature.record('bot', 140);
            feature.record('fraud', 140);
            feature.record('adwalls', 140);
            await settle();
            // 420ms combined crosses 400; no single run crossed 150 and no
            // per-detector total crossed 250
            expect(severePayloads(capturedEvents)).toEqual([{ kind: 'combined', detector: 'combined', thresholdMs: 400 }]);
        });

        it('respects per-group overrides for the severe edge', async () => {
            const { feature, capturedEvents } = createFeature({
                detectorOverrides: {
                    bot: { singleRunThresholdsMs: [500] },
                },
            });
            feature.record('bot', 200); // over the default 150, under the overridden 500
            await settle();
            expect(severePayloads(capturedEvents)).toEqual([]);
        });

        it('emits the ordinary counters alongside a severe fire', async () => {
            const { feature, captured } = createFeature();
            feature.record('bot', 200);
            await settle();
            expect(captured).toContain('detectorPerf_severe');
            expect(captured).toContain('detectorPerf_bot_ran');
            expect(captured).toContain('detectorPerf_bot_over150ms');
        });

        it('caps severe emissions per frame at the default of 10', async () => {
            // Pin total/combined edges high so only single-run severes fire,
            // then cross the edge with 15 distinct detector IDs.
            const { feature, capturedEvents } = createFeature({
                defaults: { totalPerPageThresholdsMs: [100000] },
                combinedThresholdsMs: [100000],
            });
            for (let i = 0; i < 15; i++) {
                feature.record('adwalls', 200, `adwalls.generic_${i}`);
            }
            await settle();
            expect(severePayloads(capturedEvents).length).toBe(10);
        });

        it('reads the severe cap from config', async () => {
            const { feature, capturedEvents } = createFeature({
                defaults: { totalPerPageThresholdsMs: [100000] },
                combinedThresholdsMs: [100000],
                maxSeverePerPage: 2,
            });
            feature.record('bot', 200);
            feature.record('fraud', 200);
            feature.record('adwalls', 200);
            await settle();
            expect(severePayloads(capturedEvents).map((data) => data?.detector)).toEqual(['bot', 'fraud']);
        });

        it('ignores an invalid severe cap setting', async () => {
            const { feature, capturedEvents } = createFeature({
                defaults: { totalPerPageThresholdsMs: [100000] },
                combinedThresholdsMs: [100000],
                maxSeverePerPage: -1,
            });
            feature.record('bot', 200);
            feature.record('fraud', 200);
            feature.record('adwalls', 200);
            await settle();
            expect(severePayloads(capturedEvents).length).toBe(3);
        });
    });

    describe('record input validation', () => {
        it('ignores invalid names and durations', async () => {
            const { feature, captured } = createFeature();
            feature.record('bad name!', 10);
            feature.record('', 10);
            // @ts-expect-error - invalid input on purpose
            feature.record(null, 10);
            feature.record('bot', -1);
            feature.record('bot', NaN);
            feature.record('bot', Infinity);
            // @ts-expect-error - invalid input on purpose
            feature.record('bot', '10');
            await settle();
            expect(captured).toEqual(['detectorPerf_measured']);
        });

        it('accepts namespaced names for future detector call sites', async () => {
            const { feature, captured } = createFeature();
            feature.record('youtube.sweep', 10);
            await settle();
            expect(captured).toContain('detectorPerf_youtube.sweep_ran');
        });

        it('counts zero-duration runs (coarsened timers) as runs', async () => {
            const { feature, captured } = createFeature();
            feature.record('bot', 0);
            await settle();
            expect(captured).toContain('detectorPerf_bot_ran');
            expect(feature.getStats()?.detectors.bot).toEqual({ runs: 1, totalMs: 0, worstMs: 0 });
        });
    });

    describe('missing webEvents feature', () => {
        it('records and accumulates safely when webEvents is absent', async () => {
            const args = {
                site: { domain: 'example.com', url: 'https://example.com/page' },
                platform: {},
                featureSettings: { detectorPerf: {} },
                bundledConfig: undefined,
                messagingContextName: 'test',
            };
            const feature = new DetectorPerf('detectorPerf', undefined, {}, args);
            expect(() => feature.init()).not.toThrow();
            // 200ms also exercises the severe dispatch path
            expect(() => feature.record('bot', 200)).not.toThrow();
            await settle();
            expect(feature.getStats()?.detectors.bot).toEqual({ runs: 1, totalMs: 200, worstMs: 200 });
        });
    });

    describe('getStats breakage-report snapshot', () => {
        it('returns empty stats when no detector ran', () => {
            const { feature } = createFeature();
            expect(feature.getStats()).toEqual({ combinedTotalMs: 0, detectors: {} });
        });

        it('accumulates exact runs, total and worst per detector', () => {
            const { feature } = createFeature();
            feature.record('bot', 5);
            feature.record('bot', 40);
            feature.record('fraud', 10);
            expect(feature.getStats()).toEqual({
                combinedTotalMs: 55,
                detectors: {
                    bot: { runs: 2, totalMs: 45, worstMs: 40 },
                    fraud: { runs: 1, totalMs: 10, worstMs: 10 },
                },
            });
        });

        it('keys grouped detectors by exact config ID via the detail argument', () => {
            const { feature } = createFeature();
            feature.record('adwalls', 10, 'adwalls.generic_en');
            feature.record('adwalls', 20, 'adwalls.generic_en');
            feature.record('captcha', 5, 'captcha.recaptcha');
            expect(feature.getStats()).toEqual({
                combinedTotalMs: 35,
                detectors: {
                    'adwalls.generic_en': { runs: 2, totalMs: 30, worstMs: 20 },
                    'captcha.recaptcha': { runs: 1, totalMs: 5, worstMs: 5 },
                },
            });
        });

        it('falls back to the group key when the detail is invalid', () => {
            const { feature } = createFeature();
            feature.record('adwalls', 10, 'bad detail!');
            expect(feature.getStats()?.detectors).toEqual({
                adwalls: { runs: 1, totalMs: 10, worstMs: 10 },
            });
        });

        it('rounds durations to 0.1ms', () => {
            const { feature } = createFeature();
            feature.record('bot', 1.23456);
            feature.record('bot', 2.34567);
            expect(feature.getStats()).toEqual({
                combinedTotalMs: 3.6,
                detectors: {
                    bot: { runs: 2, totalMs: 3.6, worstMs: 2.3 },
                },
            });
        });
    });

    describe('debug stats broadcast', () => {
        // The actual CustomEvent dispatch is asserted in the Playwright
        // integration suite (Node's globalThis is not an EventTarget, so the
        // captured dispatchEvent is undefined here). These tests cover the
        // debug-flag gating: the broadcast path builds its payload from
        // getStats(), so a getStats call marks the gate as open.

        it('never builds a broadcast payload without the debug flag', () => {
            const { feature } = createFeature();
            const statsSpy = spyOn(feature, 'getStats').and.callThrough();
            feature.record('bot', 40);
            expect(statsSpy).not.toHaveBeenCalled();
        });

        it('builds a broadcast payload per recorded run with the debug flag', () => {
            const { feature } = createFeature({}, { debug: true });
            const statsSpy = spyOn(feature, 'getStats').and.callThrough();
            feature.record('bot', 40);
            feature.record('fraud', 5);
            expect(statsSpy).toHaveBeenCalledTimes(2);
        });

        it('does not let broadcast failures affect recording', async () => {
            const { feature, captured } = createFeature({}, { debug: true });
            spyOn(feature, 'getStats').and.throwError('boom');
            expect(() => feature.record('bot', 40)).not.toThrow();
            // the run was still recorded and its events still emitted
            await settle();
            expect(captured).toContain('detectorPerf_bot_ran');
        });
    });

    describe('dispatch totals', () => {
        /**
         * @param {Array<{type: string, data?: Record<string, unknown>}>} capturedEvents
         */
        function dispatchSevere(capturedEvents) {
            return capturedEvents
                .filter((event) => event.type === 'detectorPerf_severe' && event.data?.kind === 'dispatch')
                .map((event) => event.data);
        }

        it('adds the runs of one dispatch, listing each in the order it ran', () => {
            // An auto tick running X then Y, neither reaching a wait
            const { feature } = createFeature();
            feature.record('adwalls', 6, 'adwalls.x', false, 1);
            feature.record('adwalls', 4, 'adwalls.y', false, 1);
            feature.record('adwalls', 2, 'adwalls.x', false, 1);
            expect(feature.getStats()?.worstDispatch).toEqual({
                totalMs: 12,
                slices: [
                    { detector: 'adwalls.x', ms: 6 },
                    { detector: 'adwalls.y', ms: 4 },
                    { detector: 'adwalls.x', ms: 2 },
                ],
            });
        });

        it('marks a slice that resumes a run, and a wait miss', () => {
            const { feature } = createFeature();
            feature.record('captcha', 1, 'captcha.a', false, 1, 'miss');
            feature.record('captcha', 2, 'captcha.b', false, 1, 'continue');
            feature.record('captcha', 3, 'captcha.c', false, 1, 'start');
            expect(feature.getStats()?.worstDispatch?.slices).toEqual([
                { detector: 'captcha.a', ms: 1, miss: true },
                { detector: 'captcha.b', ms: 2, resume: true },
                { detector: 'captcha.c', ms: 3 },
            ]);
        });

        it('names the detector whose detector event started or resumed a slice', () => {
            const { feature } = createFeature();
            feature.record('captcha', 1, 'captcha.a', false, { id: 1, trigger: { via: 'auto' } });
            feature.record('captcha', 2, 'captcha.b', false, { id: 1, by: 'captcha.a' });
            feature.record('captcha', 3, 'captcha.a', false, { id: 1, by: 'captcha.b' }, 'continue');
            feature.record('captcha', 4, 'captcha.c', false, { id: 1, by: 'not a name' });
            expect(feature.getStats()?.worstDispatch?.slices).toEqual([
                { detector: 'captcha.a', ms: 1 },
                { detector: 'captcha.b', ms: 2, by: 'captcha.a' },
                { detector: 'captcha.a', ms: 3, by: 'captcha.b', resume: true },
                { detector: 'captcha.c', ms: 4 },
            ]);
        });

        it('rounds each slice to 0.1ms', () => {
            const { feature } = createFeature();
            feature.record('adwalls', 1.234, 'adwalls.x', false, 1);
            feature.record('adwalls', 2.06, 'adwalls.y', false, 1);
            expect(feature.getStats()?.worstDispatch).toEqual({
                totalMs: 3.3,
                slices: [
                    { detector: 'adwalls.x', ms: 1.2 },
                    { detector: 'adwalls.y', ms: 2.1 },
                ],
            });
        });

        it("includes what started the dispatch, from its first run's trigger", () => {
            const { feature } = createFeature();
            // @ts-expect-error - a value that isn't a string or true is dropped
            feature.record('adwalls', 6, 'adwalls.x', false, { id: 1, trigger: { via: 'delay', event: 'click', ignored: 3 } });
            feature.record('adwalls', 4, 'adwalls.y', false, { id: 1, trigger: { via: 'auto' } });
            expect(feature.getStats()?.worstDispatch).toEqual({
                totalMs: 10,
                trigger: { via: 'delay', event: 'click' },
                slices: [
                    { detector: 'adwalls.x', ms: 6 },
                    { detector: 'adwalls.y', ms: 4 },
                ],
            });
        });

        it('leaves out a trigger with no via', () => {
            const { feature } = createFeature();
            // @ts-expect-error - a trigger needs a via
            feature.record('adwalls', 6, 'adwalls.x', false, { id: 1, trigger: { event: 'click' } });
            expect(feature.getStats()?.worstDispatch).toEqual({ totalMs: 6, slices: [{ detector: 'adwalls.x', ms: 6 }] });
        });

        it('lists the first 20 slices by default, and counts the rest', () => {
            const { feature } = createFeature();
            for (let i = 0; i < 22; i++) feature.record('adwalls', 1, `adwalls.d${i}`, false, 1);
            const worst = feature.getStats()?.worstDispatch;
            expect(worst?.totalMs).toBe(22);
            expect(worst?.slices.map((slice) => slice.detector)).toEqual(Array.from({ length: 20 }, (_, i) => `adwalls.d${i}`));
            expect(worst?.omittedSlices).toBe(2);
        });

        it('lists as many slices as breakageReport.maxDispatchSlices sets, none for 0 and all for null', () => {
            for (const [maxDispatchSlices, listed] of /** @type {Array<[number | null, number]>} */ ([
                [2, 2],
                [0, 0],
                [null, 25],
            ])) {
                const { feature } = createFeature({ breakageReport: { maxDispatchSlices } });
                for (let i = 0; i < 25; i++) feature.record('adwalls', 1, 'adwalls.x', false, 1);
                const worst = feature.getStats()?.worstDispatch;
                expect(worst?.slices.length).withContext(String(maxDispatchSlices)).toBe(listed);
                expect(worst?.omittedSlices)
                    .withContext(String(maxDispatchSlices))
                    .toBe(listed === 25 ? undefined : 25 - listed);
            }
        });

        it('lists the default number of slices when breakageReport.maxDispatchSlices is invalid', () => {
            for (const maxDispatchSlices of [-1, 1.5, '3', true, undefined]) {
                const { feature } = createFeature({ breakageReport: { maxDispatchSlices } });
                for (let i = 0; i < 21; i++) feature.record('adwalls', 1, 'adwalls.x', false, 1);
                expect(feature.getStats()?.worstDispatch?.slices.length).withContext(String(maxDispatchSlices)).toBe(20);
            }
        });

        it('keeps the dispatch with the largest total', () => {
            const { feature } = createFeature();
            feature.record('adwalls', 6, 'adwalls.x', false, 1);
            feature.record('adwalls', 4, 'adwalls.y', false, 1);
            feature.record('captcha', 8, 'captcha.z', false, 2);
            feature.record('adwalls', 12, 'adwalls.y', false, 3);
            feature.record('adwalls', 1, 'adwalls.x', false, 4);
            expect(feature.getStats()?.worstDispatch).toEqual({ totalMs: 12, slices: [{ detector: 'adwalls.y', ms: 12 }] });
        });

        it('leaves worstDispatch out when no run had a dispatch ID', () => {
            const { feature } = createFeature();
            feature.record('bot', 5);
            feature.record('bot', 5, undefined, false, 0);
            feature.record('bot', 5, undefined, false, 1.5);
            feature.record('bot', 5, undefined, false, { id: 0, trigger: { via: 'auto' } });
            expect(feature.getStats()).toEqual({ combinedTotalMs: 20, detectors: { bot: { runs: 4, totalMs: 20, worstMs: 5 } } });
        });

        it('fires severe once a dispatch total goes past the highest dispatch edge, against the largest share', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('adwalls', 60, 'adwalls.x', false, 1);
            feature.record('adwalls', 80, 'adwalls.y', false, 1);
            feature.record('captcha', 20, 'captcha.z', false, 1);
            feature.record('captcha', 20, 'captcha.z', false, 1);
            await settle();
            expect(dispatchSevere(capturedEvents)).toEqual([{ kind: 'dispatch', detector: 'adwalls.y', thresholdMs: 150 }]);
            // No single run went past 150
            expect(capturedEvents.filter((event) => event.data?.kind === 'single')).toEqual([]);
        });

        it('emits every dispatch edge a dispatch total crosses, once per frame', async () => {
            const { feature, captured } = createFeature();
            feature.record('adwalls', 10, 'adwalls.x', false, 1);
            feature.record('captcha', 10, 'captcha.z', false, 1);
            feature.record('adwalls', 40, 'adwalls.x', false, 2);
            feature.record('captcha', 20, 'captcha.z', false, 2);
            await settle();
            expect(captured.filter((type) => type.startsWith('detectorPerf_dispatch_'))).toEqual([
                'detectorPerf_dispatch_over16ms',
                'detectorPerf_dispatch_over50ms',
            ]);
        });

        it('does not cross a dispatch edge with runs in separate dispatches', async () => {
            const { feature, captured } = createFeature();
            feature.record('adwalls', 10, 'adwalls.x', false, 1);
            feature.record('adwalls', 10, 'adwalls.x', false, 2);
            feature.record('adwalls', 10, 'adwalls.x');
            await settle();
            expect(captured.filter((type) => type.startsWith('detectorPerf_dispatch_'))).toEqual([]);
        });

        it('uses configured dispatch edges, falling back to the defaults when they are malformed', async () => {
            const configured = createFeature({ dispatchThresholdsMs: [5, 25] });
            configured.feature.record('adwalls', 30, 'adwalls.x', false, 1);
            const malformed = createFeature({ dispatchThresholdsMs: 'nope' });
            malformed.feature.record('adwalls', 30, 'adwalls.x', false, 1);
            await settle();
            expect(configured.captured.filter((type) => type.startsWith('detectorPerf_dispatch_'))).toEqual([
                'detectorPerf_dispatch_over5ms',
                'detectorPerf_dispatch_over25ms',
            ]);
            expect(malformed.captured.filter((type) => type.startsWith('detectorPerf_dispatch_'))).toEqual([
                'detectorPerf_dispatch_over16ms',
            ]);
        });

        it('fires severe for every crossed dispatch edge at or above the configured dispatch cutoff, highest first', async () => {
            const { feature, capturedEvents } = createFeature({ dispatchSevereThresholdMs: 50 });
            feature.record('adwalls', 100, 'adwalls.x', false, 1);
            feature.record('adwalls', 100, 'adwalls.y', false, 1);
            await settle();
            expect(dispatchSevere(capturedEvents)).toEqual([
                { kind: 'dispatch', detector: 'adwalls.x', thresholdMs: 50 },
                { kind: 'dispatch', detector: 'adwalls.x', thresholdMs: 150 },
            ]);
        });

        it('fires severe for edges crossed together highest first', async () => {
            const { feature, capturedEvents } = createFeature({ dispatchSevereThresholdMs: 16 });
            feature.record('adwalls', 200, 'adwalls.x', false, 1);
            await settle();
            expect(dispatchSevere(capturedEvents)).toEqual([
                { kind: 'dispatch', detector: 'adwalls.x', thresholdMs: 150 },
                { kind: 'dispatch', detector: 'adwalls.x', thresholdMs: 50 },
                { kind: 'dispatch', detector: 'adwalls.x', thresholdMs: 16 },
            ]);
        });

        it('does not fire an edge again in the same dispatch when another detector takes the largest share', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('adwalls', 160, 'adwalls.x', false, 1);
            feature.record('adwalls', 200, 'adwalls.y', false, 1);
            await settle();
            expect(dispatchSevere(capturedEvents)).toEqual([{ kind: 'dispatch', detector: 'adwalls.x', thresholdMs: 150 }]);
        });

        it('ignores the single-run severe cutoff for dispatches', async () => {
            const { feature, capturedEvents } = createFeature({ singleRunSevereThresholdMs: 16 });
            feature.record('adwalls', 30, 'adwalls.x', false, 1);
            feature.record('adwalls', 30, 'adwalls.y', false, 1);
            await settle();
            expect(dispatchSevere(capturedEvents)).toEqual([]);
        });

        it('falls back to the highest dispatch edge when the dispatch cutoff is invalid', async () => {
            const { feature, capturedEvents } = createFeature({ dispatchThresholdsMs: [10, 40], dispatchSevereThresholdMs: -1 });
            feature.record('adwalls', 30, 'adwalls.x', false, 1);
            feature.record('adwalls', 30, 'adwalls.y', false, 1);
            await settle();
            expect(dispatchSevere(capturedEvents)).toEqual([{ kind: 'dispatch', detector: 'adwalls.x', thresholdMs: 40 }]);
        });

        it('does not fire severe for a dispatch at or under the cutoff', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('adwalls', 100, 'adwalls.x', false, 1);
            feature.record('adwalls', 50, 'adwalls.y', false, 1);
            feature.record('adwalls', 100, 'adwalls.x', false, 2);
            await settle();
            expect(dispatchSevere(capturedEvents)).toEqual([]);
        });

        it('passes the dispatch through timeDetector', () => {
            const { feature } = createFeature();
            const caller = {
                callFeatureMethod: (featureName, methodName, name, _durationMs, detail, failed, dispatch) => {
                    if (featureName === 'detectorPerf' && methodName === 'record') {
                        feature.record(name, 3, detail, failed, dispatch);
                    }
                    return Promise.resolve(undefined);
                },
            };
            // @ts-expect-error - minimal caller stub for test
            timeDetector(caller, 'adwalls', () => true, 'adwalls.x', undefined, { id: 7, trigger: { via: 'auto' } });
            // @ts-expect-error - minimal caller stub for test
            timeDetector(caller, 'adwalls', () => true, 'adwalls.y', undefined, { id: 7, trigger: { via: 'auto' } });
            expect(feature.getStats()?.worstDispatch).toEqual({
                totalMs: 6,
                trigger: { via: 'auto' },
                slices: [
                    { detector: 'adwalls.x', ms: 3 },
                    { detector: 'adwalls.y', ms: 3 },
                ],
            });
        });
    });

    describe('slices of a run that suspends', () => {
        // A run that starts (S1), misses twice (M1, M2) and resumes (S2)
        function pageEventWithWait(feature) {
            feature.record('unresponsive', 4, 'unresponsive.s', false, 1, 'start');
            feature.record('unresponsive', 1, 'unresponsive.s', false, 2, 'miss');
            feature.record('unresponsive', 2, 'unresponsive.s', false, 3, 'miss');
            feature.record('unresponsive', 5, 'unresponsive.s', false, 4, 'continue');
        }

        it('counts the run once, with its total across the slices that move it forward', () => {
            const { feature } = createFeature();
            pageEventWithWait(feature);
            expect(feature.getStats()?.detectors['unresponsive.s']).toEqual({
                runs: 1,
                totalMs: 12,
                worstMs: 9,
                worstSliceMs: 5,
                waitMisses: 2,
                waitMissMs: 3,
            });
        });

        it('adds wait misses to the accumulated totals', () => {
            const { feature } = createFeature();
            pageEventWithWait(feature);
            expect(feature.getStats()?.combinedTotalMs).toBe(12);
        });

        it('leaves the slice fields out for a detector whose runs never suspended', () => {
            const { feature } = createFeature();
            feature.record('adwalls', 4, 'adwalls.x');
            expect(feature.getStats()?.detectors['adwalls.x']).toEqual({ runs: 1, totalMs: 4, worstMs: 4 });
        });

        it('fires a single-run edge at the slice whose run total crosses it, and `ran` once', async () => {
            const { feature, captured } = createFeature();
            feature.record('unresponsive', 6, 'unresponsive.s', false, 1, 'start');
            await settle();
            expect(captured).not.toContain('detectorPerf_unresponsive_over8ms');
            feature.record('unresponsive', 6, 'unresponsive.s', false, 2, 'miss');
            await settle();
            expect(captured).not.toContain('detectorPerf_unresponsive_over8ms');
            feature.record('unresponsive', 3, 'unresponsive.s', false, 3, 'continue');
            await settle();
            expect(captured).toContain('detectorPerf_unresponsive_over8ms');
            expect(captured.filter((type) => type === 'detectorPerf_unresponsive_ran').length).toBe(1);
        });

        it('starts a new run total at each first slice', () => {
            const { feature } = createFeature();
            feature.record('unresponsive', 5, 'unresponsive.s', false, 1, 'start');
            feature.record('unresponsive', 5, 'unresponsive.s', false, 2, 'continue');
            feature.record('unresponsive', 3, 'unresponsive.s', false, 3, 'start');
            feature.record('unresponsive', 3, 'unresponsive.s', false, 4, 'continue');
            expect(feature.getStats()?.detectors['unresponsive.s']?.worstMs).toBe(10);
        });

        /**
         * @param {string[]} captured
         */
        function sliceEvents(captured) {
            return captured.filter((type) => type.includes('_slice_'));
        }

        /**
         * @param {Array<{type: string, data?: Record<string, unknown>}>} capturedEvents
         */
        function sliceSevere(capturedEvents) {
            return capturedEvents
                .filter((event) => event.type === 'detectorPerf_severe' && event.data?.kind === 'slice')
                .map((event) => event.data);
        }

        it('has no slice edges unless configured', async () => {
            const { feature, capturedEvents } = createFeature();
            feature.record('unresponsive', 400, 'unresponsive.s', false, 1, 'start');
            feature.record('unresponsive', 400, 'unresponsive.s', false, 2, 'continue');
            await settle();
            expect(sliceEvents(capturedEvents.map((event) => event.type))).toEqual([]);
            expect(sliceSevere(capturedEvents)).toEqual([]);
        });

        it('emits every slice edge a single slice crosses, wait misses included', async () => {
            const { feature, captured } = createFeature({ defaults: { sliceThresholdsMs: [4, 8, 16] } });
            feature.record('unresponsive', 3, 'unresponsive.s', false, 1, 'start');
            feature.record('unresponsive', 3, 'unresponsive.s', false, 2, 'continue');
            await settle();
            // The run total is 6, but no slice went past 4
            expect(sliceEvents(captured)).toEqual([]);
            feature.record('unresponsive', 10, 'unresponsive.s', false, 3, 'miss');
            await settle();
            expect(sliceEvents(captured)).toEqual(['detectorPerf_unresponsive_slice_over4ms', 'detectorPerf_unresponsive_slice_over8ms']);
        });

        it('applies per-group slice edges only to the named group', async () => {
            const { feature, captured } = createFeature({ detectorOverrides: { unresponsive: { sliceThresholdsMs: [4] } } });
            feature.record('unresponsive', 5, 'unresponsive.s', false, 1, 'start');
            feature.record('adwalls', 5, 'adwalls.x', false, 2, 'start');
            await settle();
            expect(sliceEvents(captured)).toEqual(['detectorPerf_unresponsive_slice_over4ms']);
        });

        it('fires severe for every crossed slice edge at or above the configured cutoff, against the exact detector', async () => {
            const { feature, capturedEvents } = createFeature({
                defaults: { sliceThresholdsMs: [4, 8, 16] },
                sliceSevereThresholdMs: 8,
            });
            feature.record('unresponsive', 3, 'unresponsive.s', false, 1, 'start');
            feature.record('unresponsive', 20, 'unresponsive.s', false, 2, 'continue');
            await settle();
            expect(sliceSevere(capturedEvents)).toEqual([
                { kind: 'slice', detector: 'unresponsive.s', thresholdMs: 16 },
                { kind: 'slice', detector: 'unresponsive.s', thresholdMs: 8 },
            ]);
        });

        it('falls back to the highest slice edge when the slice cutoff is invalid', async () => {
            const { feature, capturedEvents } = createFeature({
                detectorOverrides: { unresponsive: { sliceThresholdsMs: [4, 8] } },
                sliceSevereThresholdMs: 'nope',
            });
            feature.record('unresponsive', 10, 'unresponsive.s', false, 1, 'start');
            await settle();
            expect(sliceSevere(capturedEvents)).toEqual([{ kind: 'slice', detector: 'unresponsive.s', thresholdMs: 8 }]);
        });

        it('fires no slice severe for a group without slice edges', async () => {
            const { feature, capturedEvents } = createFeature({
                detectorOverrides: { unresponsive: { sliceThresholdsMs: [4] } },
                sliceSevereThresholdMs: 4,
            });
            feature.record('adwalls', 10, 'adwalls.x', false, 1, 'start');
            await settle();
            expect(sliceSevere(capturedEvents)).toEqual([]);
        });

        it('ignores an unknown slice kind', () => {
            const { feature } = createFeature();
            feature.record('unresponsive', 5, 'unresponsive.s', false, 1, /** @type {any} */ ('other'));
            expect(feature.getStats()?.detectors).toEqual({});
        });
    });

    describe('timeDetector wrapper', () => {
        it('returns the wrapped result and records the duration', async () => {
            const { feature, captured } = createFeature();
            const caller = {
                callFeatureMethod: (featureName, methodName, name, durationMs, detail, failed) => {
                    if (featureName === 'detectorPerf' && methodName === 'record') {
                        feature.record(name, durationMs, detail, failed);
                    }
                    return Promise.resolve(undefined);
                },
            };
            // @ts-expect-error - minimal caller stub for test
            const result = timeDetector(caller, 'bot', () => 'detected');
            expect(result).toBe('detected');
            await settle();
            expect(captured).toContain('detectorPerf_bot_ran');
            expect(captured).not.toContain('detectorPerf_bot_failed');
        });

        it('records failed timing and preserves the wrapped exception', async () => {
            const { feature, captured } = createFeature();
            const caller = {
                callFeatureMethod: (featureName, methodName, name, durationMs, detail, failed) => {
                    if (featureName === 'detectorPerf' && methodName === 'record') {
                        feature.record(name, durationMs, detail, failed);
                    }
                    return Promise.resolve(undefined);
                },
            };
            const error = new Error('detector failed');

            expect(() =>
                timeDetector(
                    // @ts-expect-error - minimal caller stub for test
                    caller,
                    'captcha',
                    () => {
                        throw error;
                    },
                    'captcha.recaptcha',
                ),
            ).toThrow(error);
            await settle();
            expect(captured).toContain('detectorPerf_captcha_ran');
            expect(captured).toContain('detectorPerf_captcha_failed');
        });

        it('passes the attribution detail through to record', async () => {
            const { feature, capturedEvents } = createFeature();
            const caller = {
                callFeatureMethod: (featureName, methodName, name, _durationMs, detail) => {
                    if (featureName === 'detectorPerf' && methodName === 'record') {
                        // Deliver a synthetic severe-crossing duration so attribution is observable
                        feature.record(name, 200, detail);
                    }
                    return Promise.resolve(undefined);
                },
            };
            // @ts-expect-error - minimal caller stub for test
            timeDetector(caller, 'captcha', () => true, 'captcha.recaptcha');
            await settle();
            const severe = capturedEvents.find((event) => event.type === 'detectorPerf_severe');
            expect(severe?.data?.detector).toBe('captcha.recaptcha');
        });

        it('never lets recording failures affect the call site', () => {
            const throwingCaller = {
                callFeatureMethod: () => {
                    throw new Error('boom');
                },
            };
            // @ts-expect-error - minimal caller stub for test
            expect(timeDetector(throwingCaller, 'bot', () => 42)).toBe(42);

            const rejectingCaller = {
                callFeatureMethod: () => Promise.reject(new Error('boom')),
            };
            // @ts-expect-error - minimal caller stub for test
            expect(timeDetector(rejectingCaller, 'bot', () => 'ok')).toBe('ok');
        });
    });
});
