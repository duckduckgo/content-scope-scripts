import ContentFeature from '../content-feature.js';
// eslint-disable-next-line no-redeclare
import { hasOwnProperty, isArray, objectEntries, performanceNow, CustomEvent, dispatchEvent, Map, Set } from '../captured-globals.js';

/**
 * Default threshold bin edges (ms). These are discovery bins, not perf
 * budgets — remote config overrides them via the feature settings
 * (`defaults.singleRunThresholdsMs` etc.), and edges are encoded into the
 * emitted event-type names, which must match EventHub `source` entries in
 * the telemetry config.
 */
const DEFAULT_SINGLE_RUN_THRESHOLDS_MS = [8, 16, 50, 150];
const DEFAULT_TOTAL_PER_PAGE_THRESHOLDS_MS = [50, 100, 250];
const DEFAULT_COMBINED_THRESHOLDS_MS = [100, 250, 500];
const DEFAULT_DISPATCH_THRESHOLDS_MS = [16, 50, 150];
/**
 * Slice edges are empty unless configured, because a run that never waits is one slice and its slice
 * edges would repeat its single-run edges.
 * @type {number[]}
 */
const DEFAULT_SLICE_THRESHOLDS_MS = [];

/**
 * Cap on severe emissions per frame. Severe crossings are rare by
 * construction under sane thresholds, so the cap only matters when a bad
 * config push (e.g. near-zero edges) would otherwise turn every detector on
 * every frame into an immediate pixel across the fleet.
 */
const DEFAULT_MAX_SEVERE_PER_PAGE = 10;

/** The slices of the worst dispatch listed in breakage reports, unless `breakageReport.maxDispatchSlices` sets another limit. */
const DEFAULT_MAX_DISPATCH_SLICES = 20;

/**
 * Detector group and detailed identities use alphanumeric segments separated
 * by `.`, `_` or `-`. Group names appear in periodic event names, while exact
 * config IDs appear in breakage reports and single-run severe-event data.
 * Privacy config derives the enabled groups at build time and validates the
 * complete event set.
 */
const NAME_PATTERN = /^[a-zA-Z0-9]+(?:[._-][a-zA-Z0-9]+)*$/;

const EVENT_PREFIX = 'detectorPerf';

/**
 * Event type for severe crossings: fired so that native EventHub can forward
 * it as an immediate pixel. The data payload
 * carries exact detector attribution for single-run crossings and group
 * attribution for accumulated-total crossings.
 */
const SEVERE_EVENT_TYPE = `${EVENT_PREFIX}_severe`;

/**
 * Debug-only page broadcast: a CustomEvent carrying the current stats
 * snapshot, dispatched on `window` after every recorded run so test pages
 * can render live timings for human testing. Gated on the platform debug
 * flag — production builds never set it, so the branch is inert there and
 * the "measurement is never page-observable" invariant holds for users.
 * The detail is a JSON *string*: primitives cross isolated-world
 * boundaries on all platforms, while objects created in an isolated world
 * are not readable by the page on Chromium.
 */
const DEBUG_STATS_EVENT_TYPE = `${EVENT_PREFIX}DebugStats`;

/**
 * @typedef {{ runs: number, totalMs: number, worstMs: number }} DetectorStats
 * @typedef {DetectorStats & { worstSliceMs: number, waitMisses: number, waitMissMs: number, suspended: boolean }} DetailedStats - with the slice fields, reported once a run of the detector suspended
 * @typedef {DetectorStats & { worstSliceMs?: number, waitMisses?: number, waitMissMs?: number }} ReportedStats
 * @typedef {'start' | 'continue' | 'miss'} SliceKind - a run's first slice, a later slice that moves it forward, or a wait miss that leaves it suspended
 * @typedef {{ singleRunThresholdsMs: number[], totalPerPageThresholdsMs: number[], sliceThresholdsMs: number[] }} DetectorThresholds
 * @typedef {'single' | 'total' | 'combined' | 'dispatch' | 'slice'} SevereKind
 * @typedef {{ via: string } & Record<string, string | true>} DispatchTrigger - what started a dispatch: the entry point, and for an arrival its config body key and type
 * @typedef {{ id: number, trigger?: DispatchTrigger, by?: string }} DispatchInfo - a run's dispatch, with what started it, and the detector whose detector event started or resumed the run
 * @typedef {{ detector: string, ms: number, by?: string, resume?: true, miss?: true }} DispatchSlice
 * @typedef {{ id: number, trigger?: DispatchTrigger, totalMs: number, shares: Map<string, number>, slices: DispatchSlice[], omittedSlices: number, severeMs: number }} DispatchStats
 * @typedef {{ totalMs: number, trigger?: DispatchTrigger, slices: DispatchSlice[], omittedSlices?: number }} ReportedDispatch
 */

/**
 * Parse a config-provided threshold list, falling back when missing or
 * malformed so that a bad setting never disables measurement.
 *
 * @param {unknown} value
 * @param {number[]} fallback
 * @returns {number[]} ascending, positive, finite edges
 */
export function parseThresholds(value, fallback) {
    if (!Array.isArray(value)) return fallback;
    const edges = value.filter((edge) => typeof edge === 'number' && Number.isFinite(edge) && edge > 0);
    if (edges.length === 0) return fallback;
    return [...new Set(edges)].sort((a, b) => a - b);
}

/**
 * Enumerate every event type detectorPerf can emit for a settings object.
 * Privacy config mirrors this contract and verifies that every type has an
 * EventHub consumer.
 *
 * @param {Record<string, any>} [settings]
 * @param {string[]} [detectorNames] detector group names known by the caller
 * @returns {string[]}
 */
export function getDetectorPerfEventTypes(settings = {}, detectorNames = []) {
    const defaults = settings.defaults ?? {};
    const overrides = settings.detectorOverrides ?? {};
    const defaultSingle = parseThresholds(defaults.singleRunThresholdsMs, DEFAULT_SINGLE_RUN_THRESHOLDS_MS);
    const defaultTotal = parseThresholds(defaults.totalPerPageThresholdsMs, DEFAULT_TOTAL_PER_PAGE_THRESHOLDS_MS);
    const defaultSlice = parseThresholds(defaults.sliceThresholdsMs, DEFAULT_SLICE_THRESHOLDS_MS);
    const combined = parseThresholds(settings.combinedThresholdsMs, DEFAULT_COMBINED_THRESHOLDS_MS);
    const types = new Set([`${EVENT_PREFIX}_measured`, SEVERE_EVENT_TYPE]);

    for (const name of detectorNames) {
        types.add(`${EVENT_PREFIX}_${name}_ran`);
        types.add(`${EVENT_PREFIX}_${name}_failed`);
        const single = parseThresholds(overrides[name]?.singleRunThresholdsMs, defaultSingle);
        const total = parseThresholds(overrides[name]?.totalPerPageThresholdsMs, defaultTotal);
        for (const edge of single) types.add(`${EVENT_PREFIX}_${name}_over${edge}ms`);
        for (const edge of total) types.add(`${EVENT_PREFIX}_${name}_total_over${edge}ms`);
        const slice = parseThresholds(overrides[name]?.sliceThresholdsMs, defaultSlice);
        for (const edge of slice) types.add(`${EVENT_PREFIX}_${name}_slice_over${edge}ms`);
    }
    for (const edge of combined) types.add(`${EVENT_PREFIX}_combined_over${edge}ms`);
    const dispatch = parseThresholds(settings.dispatchThresholdsMs, DEFAULT_DISPATCH_THRESHOLDS_MS);
    for (const edge of dispatch) types.add(`${EVENT_PREFIX}_dispatch_over${edge}ms`);

    return [...types];
}

/**
 * The detector with the largest share of a dispatch, with a tie going to the detector that ran first in it.
 *
 * @param {DispatchStats} dispatch
 * @returns {string}
 */
function largestShare(dispatch) {
    let largest = '';
    let largestMs = -1;
    for (const [detector, ms] of dispatch.shares) {
        if (ms > largestMs) {
            largest = detector;
            largestMs = ms;
        }
    }
    return largest;
}

/**
 * A run's dispatch as `record` takes it: a positive integer ID, or the ID with what started the dispatch.
 *
 * @param {unknown} value
 * @returns {DispatchInfo | undefined}
 */
function parseDispatch(value) {
    if (typeof value === 'number') return Number.isInteger(value) && value > 0 ? { id: value } : undefined;
    if (!value || typeof value !== 'object') return undefined;
    const { id, trigger, by } = /** @type {{ id?: unknown, trigger?: unknown, by?: unknown }} */ (value);
    if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) return undefined;
    const parsed = parseTrigger(trigger);
    return {
        id,
        ...(parsed && { trigger: parsed }),
        ...(typeof by === 'string' && NAME_PATTERN.test(by) && { by }),
    };
}

/**
 * Copy a dispatch's trigger, keeping its string and `true` values.
 *
 * @param {unknown} value
 * @returns {DispatchTrigger | undefined}
 */
function parseTrigger(value) {
    if (!value || typeof value !== 'object' || isArray(value)) return undefined;
    const via = /** @type {{ via?: unknown }} */ (value).via;
    if (typeof via !== 'string') return undefined;
    /** @type {DispatchTrigger} */
    const trigger = { via };
    for (const [key, field] of objectEntries(value)) {
        if (typeof field === 'string' || field === true) trigger[key] = field;
    }
    return trigger;
}

/**
 * Parse `breakageReport.maxDispatchSlices`: a non-negative integer limit, or `null` for no limit.
 *
 * @param {unknown} breakageReport
 * @returns {number}
 */
function parseMaxDispatchSlices(breakageReport) {
    if (!breakageReport || typeof breakageReport !== 'object' || !hasOwnProperty.call(breakageReport, 'maxDispatchSlices')) {
        return DEFAULT_MAX_DISPATCH_SLICES;
    }
    const value = /** @type {{ maxDispatchSlices?: unknown }} */ (breakageReport).maxDispatchSlices;
    if (value === null) return Infinity;
    return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : DEFAULT_MAX_DISPATCH_SLICES;
}

/**
 * Round a duration to 0.1ms for the breakage-report payload.
 * @param {number} ms
 * @returns {number}
 */
function roundMs(ms) {
    return Math.round(ms * 10) / 10;
}

/**
 * Measures detector execution cost per frame and reports it as coarse
 * threshold-crossing events through webEvents, where native EventHub
 * aggregates them into periodic telemetry pixels.
 *
 * Every event is monotonic and fires as soon as it first becomes true, at
 * most once per frame per event type: `measured` at feature init (top frame
 * only, so iframes cannot inflate the page denominator), `<name>_ran`
 * on a detector's first run, and each threshold event at its first crossing.
 * Nothing depends on page visibility, so a killed process or swiped-away app
 * loses nothing already observed — avoiding the data-loss bias where the
 * slowest pages are exactly the ones users abandon. When a crossing passes
 * a configured severe cutoff, `detectorPerf_severe` also fires for every
 * crossed edge at or above that cutoff (at most once per frame per detector,
 * family and edge). These
 * crossings are rare by construction and native EventHub turns them into an
 * immediate pixel with the detector name in the data payload.
 * `<name>_failed` fires when an invocation throws or gives a result the caller
 * counts as failed; failed runs still contribute
 * to duration thresholds because they consume the same on-device resources.
 *
 * No DOM or layout reads and no `performance.mark`/`measure` happen here —
 * measurement must never be observable by the page. The only exception is
 * the `detectorPerfDebugStats` CustomEvent, which exists solely for test
 * pages and fires only when the platform sets the debug flag (never in
 * production builds).
 */
export default class DetectorPerf extends ContentFeature {
    _exposedMethods = this._declareExposedMethods(['record', 'getStats']);

    /**
     * `detectorPerf` is bundled as a platform-specific dependency so it remains
     * available when protections are disabled, but loading it must not bypass
     * remote-config gating. Enabled feature settings are copied into
     * `featureSettings`; an absent/disabled feature has no own entry.
     */
    #active = false;

    /** @type {Map<string, DetectorStats>} */
    #detectors = new Map();

    /**
     * Per-page stats keyed by exact attribution (the `detail` config ID when
     * present, the group otherwise). Never feeds periodic events — only the
     * breakage-report payload, where exact IDs are wanted.
     * @type {Map<string, DetailedStats>}
     */
    #detectorsDetailed = new Map();

    /** @type {Map<string, number>} each detector's current run total so far, by exact attribution */
    #runTotals = new Map();

    /** Total ms across all recorded detectors in this frame. */
    #combinedTotalMs = 0;

    /**
     * The dispatch the last run with a dispatch ID was in. A dispatch is one call from the browser into
     * the calling feature that runs detectors, so its total is the detector work in that call stack.
     * @type {DispatchStats | undefined}
     */
    #dispatch;

    /** @type {DispatchStats | undefined} the dispatch with the largest total in this frame */
    #worstDispatch;

    /** Event types already emitted in this frame (at-most-once guard). */
    /** @type {Set<string>} */
    #emitted = new Set();

    /** @type {number[]} */
    #singleRunThresholdsMs = DEFAULT_SINGLE_RUN_THRESHOLDS_MS;

    /** @type {number[]} */
    #totalPerPageThresholdsMs = DEFAULT_TOTAL_PER_PAGE_THRESHOLDS_MS;

    /** @type {number[]} */
    #combinedThresholdsMs = DEFAULT_COMBINED_THRESHOLDS_MS;

    /** @type {number[]} */
    #sliceThresholdsMs = DEFAULT_SLICE_THRESHOLDS_MS;

    /** @type {number | undefined} */
    #sliceSevereThresholdMs;

    /** @type {number | undefined} */
    #singleRunSevereThresholdMs;

    /** @type {number | undefined} */
    #totalPerPageSevereThresholdMs;

    /** @type {number | undefined} */
    #combinedSevereThresholdMs;

    /** @type {number[]} */
    #dispatchThresholdsMs = DEFAULT_DISPATCH_THRESHOLDS_MS;

    /** @type {number | undefined} */
    #dispatchSevereThresholdMs;

    /** @type {Record<string, Partial<DetectorThresholds>>} */
    #detectorOverrides = {};

    /** how many of a dispatch's slices `worstDispatch` lists */
    #maxDispatchSlices = DEFAULT_MAX_DISPATCH_SLICES;

    /** Severe emissions so far in this frame. */
    #severeCount = 0;

    /** @type {number} */
    #maxSeverePerPage = DEFAULT_MAX_SEVERE_PER_PAGE;

    /**
     * Severe emissions in this frame, kept only under the debug flag for the
     * debug stats broadcast. Empty in production.
     * @type {Array<{ kind: SevereKind, detector: string, thresholdMs: number }>}
     */
    #severeDebugLog = [];

    init() {
        if (!hasOwnProperty.call(this.featureSettings ?? {}, this.name)) return;
        this.#active = true;
        this._readThresholdSettings();

        // Page denominator: this top frame was observed, even if no detector
        // ever runs. Fired at init like every other event fires at occurrence,
        // so no lifecycle event is needed. Top frame only: the
        // feature initializes in every injected subframe too, and without
        // this guard each iframe would inflate the "pages measured" count
        // while crossings can only come from frames where detectors run.
        if (window.self === window.top) {
            this._emit(`${EVENT_PREFIX}_measured`);
        }

        // Lets test-page overlays show "feature active" before any run.
        this._debugBroadcast(null);
    }

    _readThresholdSettings() {
        /** @type {unknown} */
        const defaults = this.getFeatureSetting('defaults');
        if (defaults && typeof defaults === 'object') {
            const defaultSettings = /** @type {Record<string, unknown>} */ (defaults);
            this.#singleRunThresholdsMs = parseThresholds(defaultSettings.singleRunThresholdsMs, DEFAULT_SINGLE_RUN_THRESHOLDS_MS);
            this.#totalPerPageThresholdsMs = parseThresholds(
                defaultSettings.totalPerPageThresholdsMs,
                DEFAULT_TOTAL_PER_PAGE_THRESHOLDS_MS,
            );
            this.#sliceThresholdsMs = parseThresholds(defaultSettings.sliceThresholdsMs, DEFAULT_SLICE_THRESHOLDS_MS);
        }
        this.#combinedThresholdsMs = parseThresholds(this.getFeatureSetting('combinedThresholdsMs'), DEFAULT_COMBINED_THRESHOLDS_MS);

        const singleRunSevereThresholdMs = this.getFeatureSetting('singleRunSevereThresholdMs');
        if (
            typeof singleRunSevereThresholdMs === 'number' &&
            Number.isFinite(singleRunSevereThresholdMs) &&
            singleRunSevereThresholdMs > 0
        ) {
            this.#singleRunSevereThresholdMs = singleRunSevereThresholdMs;
        }

        const totalPerPageSevereThresholdMs = this.getFeatureSetting('totalPerPageSevereThresholdMs');
        if (
            typeof totalPerPageSevereThresholdMs === 'number' &&
            Number.isFinite(totalPerPageSevereThresholdMs) &&
            totalPerPageSevereThresholdMs > 0
        ) {
            this.#totalPerPageSevereThresholdMs = totalPerPageSevereThresholdMs;
        }

        const combinedSevereThresholdMs = this.getFeatureSetting('combinedSevereThresholdMs');
        if (typeof combinedSevereThresholdMs === 'number' && Number.isFinite(combinedSevereThresholdMs) && combinedSevereThresholdMs > 0) {
            this.#combinedSevereThresholdMs = combinedSevereThresholdMs;
        }

        this.#dispatchThresholdsMs = parseThresholds(this.getFeatureSetting('dispatchThresholdsMs'), DEFAULT_DISPATCH_THRESHOLDS_MS);
        const dispatchSevereThresholdMs = this.getFeatureSetting('dispatchSevereThresholdMs');
        if (typeof dispatchSevereThresholdMs === 'number' && Number.isFinite(dispatchSevereThresholdMs) && dispatchSevereThresholdMs > 0) {
            this.#dispatchSevereThresholdMs = dispatchSevereThresholdMs;
        }

        const sliceSevereThresholdMs = this.getFeatureSetting('sliceSevereThresholdMs');
        if (typeof sliceSevereThresholdMs === 'number' && Number.isFinite(sliceSevereThresholdMs) && sliceSevereThresholdMs > 0) {
            this.#sliceSevereThresholdMs = sliceSevereThresholdMs;
        }

        /** @type {unknown} */
        const overrides = this.getFeatureSetting('detectorOverrides');
        if (overrides && typeof overrides === 'object' && !Array.isArray(overrides)) {
            this.#detectorOverrides = /** @type {Record<string, Partial<DetectorThresholds>>} */ (overrides);
        }

        this.#maxDispatchSlices = parseMaxDispatchSlices(this.getFeatureSetting('breakageReport'));

        const maxSevere = this.getFeatureSetting('maxSeverePerPage');
        if (typeof maxSevere === 'number' && Number.isFinite(maxSevere) && maxSevere > 0) {
            this.#maxSeverePerPage = Math.floor(maxSevere);
        }
    }

    /**
     * Threshold edges for a detector group, applying per-group overrides.
     *
     * @param {string} name
     * @returns {DetectorThresholds}
     */
    _thresholdsFor(name) {
        // Own-property check: overrides are a config-supplied map, so a key
        // like 'constructor' must not resolve through the prototype chain.
        const override = hasOwnProperty.call(this.#detectorOverrides, name) ? this.#detectorOverrides[name] : undefined;
        return {
            singleRunThresholdsMs: parseThresholds(override?.singleRunThresholdsMs, this.#singleRunThresholdsMs),
            totalPerPageThresholdsMs: parseThresholds(override?.totalPerPageThresholdsMs, this.#totalPerPageThresholdsMs),
            sliceThresholdsMs: parseThresholds(override?.sliceThresholdsMs, this.#sliceThresholdsMs),
        };
    }

    /**
     * Add one detector run's duration to the frame accumulators.
     *
     * Called (fire-and-forget) by the `timeDetector` wrapper around detector
     * invocations. Invalid input is ignored — recording must never throw
     * back into a detector call site.
     *
     * @param {string} name - detector group
     * @param {number} durationMs
     * @param {string} [detail] - exact detector identity for single-run severe
     *   attribution, e.g. `adwalls.generic_en` within the `adwalls` group.
     *   Never appears in periodic event-type names.
     * @param {boolean} [failed] - whether the detector invocation threw or gave a failed result
     * @param {number | DispatchInfo} [dispatch] - the dispatch the run is in: its ID, a positive integer the
     *   caller increments for each dispatch, optionally with what started it. Runs with the same ID as the
     *   previous run add to its dispatch total, and the trigger is read from the dispatch's first run
     * @param {SliceKind} [slice] - which part of a run the duration is: its first slice (the default), a
     *   later one that moves it forward, or a wait miss. A run is counted at its first slice, and its
     *   single-run edges are checked against its total so far. A wait miss adds to every total but the run's
     */
    record(name, durationMs, detail, failed = false, dispatch, slice = 'start') {
        if (!this.#active) return;
        if (typeof name !== 'string' || !NAME_PATTERN.test(name)) return;
        if (typeof durationMs !== 'number' || !Number.isFinite(durationMs) || durationMs < 0) return;
        if (slice !== 'start' && slice !== 'continue' && slice !== 'miss') return;

        const attributed = typeof detail === 'string' && NAME_PATTERN.test(detail) ? detail : name;
        // A detector has one run at a time, so the total by detector is its current run's
        const runTotal = slice === 'start' ? durationMs : (this.#runTotals.get(attributed) ?? 0) + (slice === 'miss' ? 0 : durationMs);
        if (slice !== 'miss') this.#runTotals.set(attributed, runTotal);

        const stats = this.#detectors.get(name) ?? { runs: 0, totalMs: 0, worstMs: 0 };
        if (slice === 'start') stats.runs += 1;
        stats.totalMs += durationMs;
        if (slice !== 'miss') stats.worstMs = Math.max(stats.worstMs, runTotal);
        this.#detectors.set(name, stats);
        this.#combinedTotalMs += durationMs;

        /** @type {DetailedStats} */
        const detailed = this.#detectorsDetailed.get(attributed) ?? {
            runs: 0,
            totalMs: 0,
            worstMs: 0,
            worstSliceMs: 0,
            waitMisses: 0,
            waitMissMs: 0,
            suspended: false,
        };
        if (slice === 'start') detailed.runs += 1;
        else detailed.suspended = true;
        detailed.totalMs += durationMs;
        if (slice !== 'miss') detailed.worstMs = Math.max(detailed.worstMs, runTotal);
        detailed.worstSliceMs = Math.max(detailed.worstSliceMs, durationMs);
        if (slice === 'miss') {
            detailed.waitMisses += 1;
            detailed.waitMissMs += durationMs;
        }
        this.#detectorsDetailed.set(attributed, detailed);

        const thresholds = this._thresholdsFor(name);
        // A wait miss leaves the run where it was, so only the accumulated edges can cross
        this._emitCrossings(name, slice === 'miss' ? 0 : runTotal, durationMs, stats, thresholds, slice === 'start');
        if (failed === true) {
            this._emit(`${EVENT_PREFIX}_${name}_failed`);
        }
        this._checkSevere(name, slice === 'miss' ? 0 : runTotal, durationMs, stats, attributed, thresholds);
        const dispatchInfo = parseDispatch(dispatch);
        if (dispatchInfo) this._recordDispatch(dispatchInfo, attributed, durationMs, slice);

        // After crossings/severe so the broadcast includes this run's effects.
        this._debugBroadcast({ name, attributed, durationMs: roundMs(durationMs), failed: failed === true });
    }

    /**
     * Add a run to its dispatch's total and emit every dispatch edge the total crosses. Each crossed edge
     * at or above the dispatch severe cutoff also fires `severe` with `kind: dispatch`, once per dispatch,
     * attributed to the detector with the largest share so far.
     * A dispatch ends when a run with another ID is recorded, so a dispatch is never left open.
     *
     * @param {DispatchInfo} info
     * @param {string} attributed - exact detector identity
     * @param {number} durationMs
     * @param {SliceKind} slice
     */
    _recordDispatch(info, attributed, durationMs, slice) {
        let dispatch = this.#dispatch;
        if (dispatch === undefined || dispatch.id !== info.id) {
            dispatch = { id: info.id, totalMs: 0, shares: new Map(), slices: [], omittedSlices: 0, severeMs: 0 };
            if (info.trigger) dispatch.trigger = info.trigger;
            this.#dispatch = dispatch;
        }
        dispatch.totalMs += durationMs;
        dispatch.shares.set(attributed, (dispatch.shares.get(attributed) ?? 0) + durationMs);
        if (dispatch.slices.length < this.#maxDispatchSlices) {
            dispatch.slices.push({
                detector: attributed,
                ms: durationMs,
                ...(info.by && { by: info.by }),
                ...(slice === 'continue' && { resume: /** @type {true} */ (true) }),
                ...(slice === 'miss' && { miss: /** @type {true} */ (true) }),
            });
        } else {
            dispatch.omittedSlices += 1;
        }
        if (this.#worstDispatch === undefined || dispatch.totalMs > this.#worstDispatch.totalMs) {
            this.#worstDispatch = dispatch;
        }

        const edges = this.#dispatchThresholdsMs;
        for (const edge of edges) {
            if (dispatch.totalMs > edge) this._emit(`${EVENT_PREFIX}_dispatch_over${edge}ms`);
        }

        const cutoff = this.#dispatchSevereThresholdMs ?? edges[edges.length - 1];
        if (cutoff === undefined) return;
        let severeMs = dispatch.severeMs;
        /** @type {string | undefined} */
        let largest;
        for (let i = edges.length - 1; i >= 0; i--) {
            const edge = edges[i];
            // Edges this dispatch has already fired severe for are skipped, so a share that grows later in
            // the dispatch can't fire the same edge again against another detector
            if (edge === undefined || edge < cutoff || edge <= dispatch.severeMs || dispatch.totalMs <= edge) continue;
            largest ??= largestShare(dispatch);
            this._emitSevere('dispatch', largest, edge);
            severeMs = Math.max(severeMs, edge);
        }
        dispatch.severeMs = severeMs;
    }

    /**
     * Emit `ran` and every newly crossed threshold edge for this run. All
     * counters are monotonic, so checking at each run is equivalent to
     * checking accumulated worst/total values — the at-most-once guard makes
     * each event fire exactly at its first crossing.
     *
     * @param {string} name
     * @param {number} durationMs - the run's total so far
     * @param {number} sliceMs - this slice's duration
     * @param {DetectorStats} stats
     * @param {DetectorThresholds} thresholds
     * @param {boolean} [started] - whether this is the run's first slice
     */
    _emitCrossings(name, durationMs, sliceMs, stats, thresholds, started = true) {
        if (started) this._emit(`${EVENT_PREFIX}_${name}_ran`);

        // Every crossed edge is emitted (not just the highest) so each
        // EventHub counter reads as an independent exceedance rate.
        for (const edge of thresholds.singleRunThresholdsMs) {
            if (durationMs > edge) this._emit(`${EVENT_PREFIX}_${name}_over${edge}ms`);
        }
        for (const edge of thresholds.sliceThresholdsMs) {
            if (sliceMs > edge) this._emit(`${EVENT_PREFIX}_${name}_slice_over${edge}ms`);
        }
        for (const edge of thresholds.totalPerPageThresholdsMs) {
            if (stats.totalMs > edge) this._emit(`${EVENT_PREFIX}_${name}_total_over${edge}ms`);
        }
        for (const edge of this.#combinedThresholdsMs) {
            if (this.#combinedTotalMs > edge) this._emit(`${EVENT_PREFIX}_combined_over${edge}ms`);
        }
    }

    /**
     * Snapshot of the exact per-detector accumulators for this frame, for
     * attachment to user-initiated breakage reports. Unlike the bucketed
     * events, values are exact and keyed by exact attribution (config IDs
     * such as `adwalls.generic_en` rather than the `adwalls` group).
     * Durations are rounded to 0.1ms to keep the payload compact —
     * finer precision is below timer granularity anyway.
     *
     * `worstDispatch` is the dispatch with the largest total, with what started it and its slices in the
     * order they ran, up to `breakageReport.maxDispatchSlices`.
     *
     * A detector whose runs suspended also has `worstSliceMs`, `waitMisses` and `waitMissMs`.
     *
     * @returns {{ combinedTotalMs: number, worstDispatch?: ReportedDispatch, detectors: Record<string, ReportedStats> } | undefined}
     */
    getStats() {
        if (!this.#active) return undefined;
        /** @type {Record<string, ReportedStats>} */
        const detectors = {};
        for (const [name, stats] of this.#detectorsDetailed) {
            detectors[name] = {
                runs: stats.runs,
                totalMs: roundMs(stats.totalMs),
                worstMs: roundMs(stats.worstMs),
                ...(stats.suspended && {
                    worstSliceMs: roundMs(stats.worstSliceMs),
                    waitMisses: stats.waitMisses,
                    waitMissMs: roundMs(stats.waitMissMs),
                }),
            };
        }
        const worst = this.#worstDispatch;
        if (worst === undefined) return { combinedTotalMs: roundMs(this.#combinedTotalMs), detectors };
        /** @type {ReportedDispatch} */
        const worstDispatch = {
            totalMs: roundMs(worst.totalMs),
            ...(worst.trigger && { trigger: worst.trigger }),
            slices: worst.slices.map((slice) => ({ ...slice, ms: roundMs(slice.ms) })),
            ...(worst.omittedSlices > 0 && { omittedSlices: worst.omittedSlices }),
        };
        return { combinedTotalMs: roundMs(this.#combinedTotalMs), worstDispatch, detectors };
    }

    /**
     * Fire immediate severe events for crossed edges at or above the
     * configured cutoff. Edges are emitted highest-first so the per-frame cap
     * preserves the strongest signals. Totals are checked against the
     * accumulated group and therefore attribute to that group, e.g. `adwalls`.
     * Without an explicit cutoff, the previous highest-edge behavior applies.
     *
     * @param {string} name
     * @param {number} durationMs - the run's total so far
     * @param {number} sliceMs - this slice's duration
     * @param {DetectorStats} stats
     * @param {string} attributed - exact detector identity for severe attribution
     * @param {DetectorThresholds} thresholds
     */
    _checkSevere(name, durationMs, sliceMs, stats, attributed, thresholds) {
        const singleEdges = thresholds.singleRunThresholdsMs;
        const singleCutoff = this.#singleRunSevereThresholdMs ?? singleEdges[singleEdges.length - 1];
        for (let i = singleEdges.length - 1; i >= 0; i--) {
            const edge = singleEdges[i];
            if (edge !== undefined && singleCutoff !== undefined && edge >= singleCutoff && durationMs > edge) {
                this._emitSevere('single', attributed, edge);
            }
        }

        const sliceEdges = thresholds.sliceThresholdsMs;
        const sliceCutoff = this.#sliceSevereThresholdMs ?? sliceEdges[sliceEdges.length - 1];
        for (let i = sliceEdges.length - 1; i >= 0; i--) {
            const edge = sliceEdges[i];
            if (edge !== undefined && sliceCutoff !== undefined && edge >= sliceCutoff && sliceMs > edge) {
                this._emitSevere('slice', attributed, edge);
            }
        }

        const totalEdges = thresholds.totalPerPageThresholdsMs;
        const totalCutoff = this.#totalPerPageSevereThresholdMs ?? totalEdges[totalEdges.length - 1];
        for (let i = totalEdges.length - 1; i >= 0; i--) {
            const edge = totalEdges[i];
            if (edge !== undefined && totalCutoff !== undefined && edge >= totalCutoff && stats.totalMs > edge) {
                this._emitSevere('total', name, edge);
            }
        }

        const combinedCutoff = this.#combinedSevereThresholdMs ?? this.#combinedThresholdsMs[this.#combinedThresholdsMs.length - 1];
        for (let i = this.#combinedThresholdsMs.length - 1; i >= 0; i--) {
            const edge = this.#combinedThresholdsMs[i];
            if (edge !== undefined && combinedCutoff !== undefined && edge >= combinedCutoff && this.#combinedTotalMs > edge) {
                this._emitSevere('combined', 'combined', edge);
            }
        }
    }

    /**
     * Fire `detectorPerf_severe` immediately, at most once per frame per
     * detector, family and threshold, and at most `maxSeverePerPage` per frame
     * in total (blast-radius cap for a misconfigured threshold push).
     *
     * @param {SevereKind} kind
     * @param {string} detector
     * @param {number} thresholdMs
     */
    _emitSevere(kind, detector, thresholdMs) {
        if (this.#severeCount >= this.#maxSeverePerPage) return;
        const guardKey = `${SEVERE_EVENT_TYPE}:${kind}:${detector}:${thresholdMs}`;
        if (this.#emitted.has(guardKey)) return;
        this.#emitted.add(guardKey);
        this.#severeCount += 1;
        if (this.isDebug) {
            this.#severeDebugLog.push({ kind, detector, thresholdMs });
        }
        void this._dispatch(SEVERE_EVENT_TYPE, { kind, detector, thresholdMs });
    }

    /**
     * Debug-only broadcast of the current stats snapshot to the page, for
     * test-page overlays during human testing. No-op unless the platform
     * set the debug flag, so production behaviour is unchanged. Failures
     * are swallowed: a page with a broken/removed EventTarget must not
     * break recording.
     *
     * INVARIANT: native release builds must never set the debug flag
     * (`args.debug`) on user pages — this event is page-observable and
     * exposes detector timing and severe-crossing attribution to any page
     * script with a listener. The debug flag is the sole gate.
     *
     * @param {{ name: string, attributed: string, durationMs: number, failed: boolean } | null} lastRun
     *   the run that triggered this broadcast, or null for the init broadcast
     */
    _debugBroadcast(lastRun) {
        if (!this.isDebug) return;
        try {
            const stats = this.getStats();
            if (!stats) return;
            const payload = {
                ...stats,
                severe: this.#severeDebugLog,
                lastRun,
            };
            dispatchEvent?.(new CustomEvent(DEBUG_STATS_EVENT_TYPE, { detail: JSON.stringify(payload) }));
        } catch {
            // never let debug plumbing affect measurement
        }
    }

    /**
     * Fire an event through webEvents, at most once per frame per event type.
     *
     * The at-most-once guard runs synchronously (before any await), so
     * repeated crossings cannot double-emit. Dispatch is fire-and-forget: the
     * call site does not await, and failures (e.g. webEvents not bundled on
     * this platform) are silently swallowed.
     *
     * @param {string} type
     */
    _emit(type) {
        if (this.#emitted.has(type)) return;
        this.#emitted.add(type);
        void this._dispatch(type);
    }

    /**
     * @param {string} type
     * @param {Record<string, unknown>} [data]
     */
    async _dispatch(type, data) {
        try {
            if (data === undefined) {
                await this.callFeatureMethod('webEvents', 'fireEvent', { type });
            } else {
                await this.callFeatureMethod('webEvents', 'fireEvent', { type, data });
            }
        } catch {
            // webEvents may not be loaded on this platform — silently ignore
        }
    }
}

/**
 * Time a synchronous detector invocation and report the duration to the
 * `detectorPerf` feature without altering the call's behaviour.
 *
 * The helper is synchronous and the dispatch is fire-and-forget: the duration
 * is computed *before* dispatch (so reporting cost never pollutes the
 * measurement) and the returned promise is intentionally not awaited (so the
 * call site keeps the detector's synchronous return value). When the
 * detectorPerf feature is disabled or absent, the wrapped call behaves
 * exactly as an unwrapped one. Thrown errors are recorded as failed runs and
 * rethrown unchanged, as are results `isFailed` holds for.
 *
 * Timing uses `performance.now` captured at module load (document-start,
 * before page scripts): in main-world builds a page override of the global
 * could otherwise throw here, breaking the wrapped detector. Value
 * poisoning by a patched clock is unavoidable in-page and is handled by
 * `record`'s input validation instead.
 *
 * @template T
 * @param {ContentFeature} feature - the calling feature, used to reach detectorPerf
 * @param {string} name - detector group
 * @param {() => T} fn - the synchronous detector invocation
 * @param {string} [detail] - exact detector identity for single-run severe
 *   attribution (e.g. `adwalls.generic_en` within `adwalls`)
 * @param {(result: T) => boolean} [isFailed] - whether a returned result is a failed run
 * @param {DispatchInfo} [dispatch] - the dispatch the invocation is in, as `record` takes it
 * @param {SliceKind | ((result: T) => SliceKind)} [slice] - which part of a run the invocation is, as `record` takes it, or a function of its result
 * @returns {T}
 */
export function timeDetector(feature, name, fn, detail, isFailed, dispatch, slice) {
    const t0 = performanceNow();
    let failed = true;
    /** @type {SliceKind | undefined} */
    let kind = typeof slice === 'function' ? 'continue' : slice;
    try {
        const result = fn();
        failed = isFailed?.(result) ?? false;
        if (typeof slice === 'function') kind = slice(result);
        return result;
    } finally {
        const durationMs = performanceNow() - t0;
        void reportDuration(feature, name, durationMs, detail, failed, dispatch, kind);
    }
}

/**
 * Fire-and-forget delivery of a recorded duration to the detectorPerf feature.
 * Failures are swallowed: recording must never affect the detector call site.
 *
 * @param {ContentFeature} feature
 * @param {string} name
 * @param {number} durationMs
 * @param {string} [detail]
 * @param {boolean} [failed]
 * @param {DispatchInfo} [dispatch]
 * @param {SliceKind} [slice]
 */
async function reportDuration(feature, name, durationMs, detail, failed, dispatch, slice) {
    try {
        await feature.callFeatureMethod('detectorPerf', 'record', name, durationMs, detail, failed, dispatch, slice);
    } catch {
        // detectorPerf may not be loaded on this platform — silently ignore
    }
}
