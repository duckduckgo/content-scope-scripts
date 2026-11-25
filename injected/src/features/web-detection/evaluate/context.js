import { isFailure } from '../model/core.js';
import { asList, isItemBuffer } from '../model/lists.js';
import { allItems, evaluate, evaluateOccurrence, single } from './evaluate.js';
import { ContextReadCache } from './read-cache.js';

/**
 * @import { Failure } from '../model/core.js'
 * @import { ActionOutcome, ItemBinder, ActionSink, Node, PredicateContext, Reader, PageReads } from '../model/types.js'
 * @import { RunArrival } from './recorders.js'
 */

/** @type {ActionSink} for a run whose actions go nowhere */
const NO_SINK = { fireEvent() {}, breakageReportData() {}, emit() {} };

/**
 * One run's state, threaded to every expression. An expression is computed each time evaluation
 * reaches it, so one inside a `where` or `field` once per item. A value read for every item is
 * `define`d before.
 *
 * @implements {PredicateContext}
 */
export class EvaluationContext {
    /** @type {Map<string, unknown>} the run names `define` has bound */
    runNames = new Map();
    /** @type {Record<string, unknown>} scalar values bound, by name, for the debug notification */
    measured = {};
    /** @type {Record<string, ActionOutcome>} each action evaluated, by config path */
    outcomes = {};
    /** @type {{ path: string, message: string } | undefined} the innermost expression an error was thrown from */
    errorAt;
    /** @type {Map<ItemBinder, unknown>} the value each `using`, `where` and `field` is binding */
    frames = new Map();
    /** whether a `done` action in the run held, so the detector is done at the end of the run */
    done = false;
    /** how many runs detector events with no `delayMs` started before this one in its task, 0 for any other run */
    depth = 0;

    /**
     * @param {Reader} reader
     * @param {Map<string, unknown>} [detectorNames] - the detector's names, which outlive the run
     * @param {PageReads} [reads] - the page reads shared with other runs
     * @param {ActionSink} [sink] - where `fireEvent` and `breakageReportData` send, as each runs
     * @param {RunArrival} [arrival] - what started the run, which `trigger` reads
     */
    constructor(reader, detectorNames = new Map(), reads = new ContextReadCache(), sink = NO_SINK, arrival = undefined) {
        this.reader = reader;
        reader.beginRun();
        this.detectorNames = detectorNames;
        this.reads = reads;
        this.sink = sink;
        this.arrival = arrival;
    }

    /**
     * @param {Node} operand - a compiled operand of `eq` or a comparison, in value position. A selected
     * list gives its one item
     * @returns {unknown}
     */
    operand(operand) {
        const value = evaluate(operand, operand.position, this);
        return isItemBuffer(value) ? single(value) : value;
    }

    /**
     * @param {Node} expression - a compiled expression, read in the position it was compiled for
     * @returns {unknown}
     */
    read(expression) {
        return evaluate(expression, expression.position, this);
    }

    /**
     * @param {Node} expression - a compiled expression in boolean position, such as one in `where`
     * @returns {boolean | Failure} the boolean, with `is` the one its predicate gives
     */
    test(expression) {
        // Compile puts a tested expression in boolean position, where it gives a boolean or a `Failure`
        return /** @type {boolean | Failure} */ (evaluateOccurrence(expression, this));
    }

    /**
     * @param {Node} expression - a compiled `args` expression in value position
     * @returns {unknown} the value, with a selected list as a new array of its items, or a `Failure`
     */
    arg(expression) {
        const value = this.read(expression);
        if (!isItemBuffer(value)) return value;
        const items = allItems(value);
        if (isFailure(items)) return items;
        // Copied by index: a method may change its argument, and the buffer is shared
        /** @type {unknown[]} */
        const array = [];
        for (let i = 0; i < items.length; i++) array.push(items[i]);
        return array;
    }

    /**
     * @param {unknown} value - a value read, such as an operand of `in`
     * @returns {unknown[] | Failure | undefined} the items of a list, or `undefined` for any other value
     */
    items(value) {
        const list = asList(value, this);
        return list && allItems(list);
    }

    /**
     * Run `fn` with `self` of a `using`, `where` or `field` bound to `value`. A binder no expression
     * inside reads `self` of binds nothing.
     *
     * @template T
     * @param {ItemBinder} binder
     * @param {unknown} value
     * @param {() => T} fn
     * @returns {T}
     */
    bind(binder, value, fn) {
        if (!binder.readsSelf) return fn();
        // Frames are keyed by binder: a list may be pulled from inside another binder's frame
        const bound = this.frames.has(binder);
        const previous = this.frames.get(binder);
        this.frames.set(binder, value);
        try {
            return fn();
        } finally {
            if (bound) this.frames.set(binder, previous);
            else this.frames.delete(binder);
        }
    }
}
