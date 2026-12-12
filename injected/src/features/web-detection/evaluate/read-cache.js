import { ReflectApply, getOwnPropertyDescriptor } from '../../../captured-globals.js';
import { getOrCreate, newMap } from '../model/core.js';

/**
 * @import { PageReads } from '../model/types.js'
 */

/**
 * Page reads kept for the life of the cache, with no check for changes: the default of an
 * `EvaluationContext` that isn't given the feature's `FrameReadCache`, such as in a unit test.
 *
 * @implements {PageReads}
 */
export class ContextReadCache {
    /** @type {Map<object, Map<string, unknown>>} */
    #byNode = new Map();

    /**
     * @template T
     * @param {object} node
     * @param {string} key
     * @param {() => T} compute - a throw keeps nothing, so each reader throws in turn
     * @returns {T}
     */
    of(node, key, compute) {
        const values = getOrCreate(this.#byNode, node, newMap);
        if (values.has(key)) return /** @type {T} */ (values.get(key));
        const value = compute();
        values.set(key, value);
        return value;
    }
}

/**
 * `MutationObserver` with the methods the cache calls, the `MutationRecord` `type` getter where the global
 * has one, and `Node.prototype.getRootNode` and the `nodeType` getter, captured from a global.
 *
 * @typedef {object} Watcher
 * @property {typeof MutationObserver} Observer
 * @property {Function} observe
 * @property {Function} takeRecords
 * @property {Function} disconnect
 * @property {Function | undefined} recordType
 * @property {Function} getRootNode
 * @property {Function} nodeType
 */

/**
 * The options a root is observed with: every change to its tree, and its attributes when `attributes`.
 *
 * @param {boolean} attributes
 * @returns {MutationObserverInit}
 */
const treeOptions = (attributes) => ({ childList: true, characterData: true, subtree: true, attributes });

/** @returns {Set<string>} */
const newSet = () => new Set();

/**
 * The timer functions the cache calls, captured from a global and bound to it.
 *
 * @typedef {object} Timers
 * @property {typeof setTimeout | undefined} setTimeout
 * @property {typeof clearTimeout | undefined} clearTimeout
 * @property {typeof queueMicrotask | undefined} queueMicrotask
 */

/**
 * The page reads of a frame, kept while the page is unchanged, so a read gives what a fresh read would.
 * `configure` sets how long a value is kept at most:
 *
 * - `0`: until the call stack that read it ends, so the detectors run together share it
 * - a number of ms: until that long after the first value was kept
 * - `null`: until the page changes or `release`
 * - `undefined`, before `configure` too: until the call stack that read it ends, with no check for changes
 *
 * Except with `undefined`, a `MutationObserver` watches the root of each node read: the document or a
 * shadow root. A value read in a detached subtree isn't kept, because inserting the subtree into the page
 * makes no record in it, and an expression such as `ancestor::*[@hidden]` would then give a different
 * value. A root's attributes are watched only while a value kept from it depends on them. The records of
 * a change reach the cache through the observer's callback, or through the records not yet delivered that
 * each read takes first. Records that are all attribute changes drop the values that depend on
 * attributes, and the roots are then observed without them. Any other record drops every value and
 * disconnects the observer, so a page that keeps changing pays for the records of each change until the
 * end of the task that first changes it after a value is kept.
 *
 * Where the global has no `MutationObserver`, every value is kept as with `undefined`.
 *
 * @implements {PageReads}
 */
export class FrameReadCache {
    /** @type {Map<object, Map<string, unknown>>} */
    #byNode = new Map();

    /** @type {Map<object, Set<string>>} the keys of the values kept that depend on attributes, by node */
    #attributeReads = new Map();

    /** @type {Map<Node, boolean>} each root observed, with whether its attributes are */
    #roots = new Map();

    /** @type {Watcher | undefined} */
    #watcher;

    /** @type {MutationObserver | undefined} created when the first value is kept */
    #observer;

    /** @type {Timers} */
    #timers;

    /** @type {number | null | undefined} the longest a value is kept, as `configure` sets it */
    #maxAgeMs;

    /** whether the expiry of the values kept is scheduled */
    #expiring = false;

    /** @type {ReturnType<typeof setTimeout> | undefined} the timer that drops the values kept */
    #expiry;

    /** whether `release` was called, after which nothing is kept */
    #released = false;

    /**
     * @param {Partial<Pick<typeof globalThis, 'MutationObserver' | 'MutationRecord' | 'Node' | 'setTimeout' | 'clearTimeout' | 'queueMicrotask'>>} global -
     * the global object to capture `MutationObserver`, the `MutationRecord` `type` getter,
     * `Node.prototype.getRootNode`, the `nodeType` getter and the timer functions from, before page scripts
     * can replace them. Without the `type` getter, every record drops every value. No observer is created
     * until a value is kept.
     */
    constructor(global) {
        const Observer = global.MutationObserver;
        const RecordPrototype = global.MutationRecord?.prototype;
        const recordType = RecordPrototype && getOwnPropertyDescriptor(RecordPrototype, 'type')?.get;
        const NodePrototype = global.Node?.prototype;
        const getRootNode = NodePrototype?.getRootNode;
        const nodeType = NodePrototype && getOwnPropertyDescriptor(NodePrototype, 'nodeType')?.get;
        if (typeof Observer === 'function' && typeof getRootNode === 'function' && typeof nodeType === 'function') {
            const { observe, takeRecords, disconnect } = Observer.prototype;
            this.#watcher = { Observer, observe, takeRecords, disconnect, recordType, getRootNode, nodeType };
        }
        this.#timers = {
            setTimeout: global.setTimeout?.bind(global),
            clearTimeout: global.clearTimeout?.bind(global),
            queueMicrotask: global.queueMicrotask?.bind(global),
        };
    }

    /**
     * Set how long a value is kept at most: `0` until the end of the call stack, a number of ms, `null`
     * until the page changes, or `undefined` until the end of the call stack with no check for changes.
     * Without a `MutationObserver`, every value is kept as with `undefined`.
     *
     * @param {number | null | undefined} maxAgeMs
     */
    configure(maxAgeMs) {
        this.#maxAgeMs = this.#watcher ? maxAgeMs : undefined;
    }

    /**
     * @template T
     * @param {object} node - a DOM node, whose tree is watched while the value is kept
     * @param {string} key
     * @param {() => T} compute - a throw keeps nothing, so each reader throws in turn
     * @param {boolean} readsAttributes - whether the value depends on attributes, so a change to one drops it
     * @returns {T}
     */
    of(node, key, compute, readsAttributes) {
        this._dropIfChanged();
        const values = this.#byNode.get(node);
        if (values?.has(key)) return /** @type {T} */ (values.get(key));
        const value = compute();
        if (this._keep(node, readsAttributes)) {
            getOrCreate(this.#byNode, node, newMap).set(key, value);
            if (readsAttributes) getOrCreate(this.#attributeReads, node, newSet).add(key);
        }
        return value;
    }

    /**
     * Drop every value kept and keep nothing from now on, as no detector will read again.
     */
    release() {
        this.#released = true;
        this._clear();
    }

    /**
     * Drop the values kept when a watched tree changed since they were, including through a change whose
     * record the observer has not delivered yet.
     */
    _dropIfChanged() {
        const watcher = this.#watcher;
        if (!watcher || !this.#observer || this.#roots.size === 0) return;
        this._onRecords(ReflectApply(watcher.takeRecords, this.#observer, []));
    }

    /**
     * Drop the values a batch of records can change: those that depend on attributes when every record is
     * an attribute change, and otherwise every value.
     *
     * @param {MutationRecord[]} records
     */
    _onRecords(records) {
        if (records.length === 0) return;
        const recordType = this.#watcher?.recordType;
        if (!recordType) {
            this._clear();
            return;
        }
        // An index loop, since the page can replace the array iterator
        for (let i = 0; i < records.length; i++) {
            if (ReflectApply(recordType, records[i], []) !== 'attributes') {
                this._clear();
                return;
            }
        }
        this._dropAttributeReads();
    }

    /**
     * Drop the values that depend on attributes, and observe each root without its attributes, as no value
     * kept depends on them.
     */
    _dropAttributeReads() {
        for (const [node, keys] of this.#attributeReads) {
            const values = this.#byNode.get(node);
            if (!values) continue;
            for (const key of keys) values.delete(key);
            if (values.size === 0) this.#byNode.delete(node);
        }
        this.#attributeReads.clear();
        const watcher = this.#watcher;
        const observer = this.#observer;
        if (!watcher || !observer) return;
        for (const [root, attributes] of this.#roots) {
            if (!attributes) continue;
            // Observing a root again replaces its options
            ReflectApply(watcher.observe, observer, [root, treeOptions(false)]);
            this.#roots.set(root, false);
        }
    }

    /**
     * Watch the tree of `node` and schedule the expiry of the values kept, before a value read from it is
     * kept. A throw while watching keeps nothing.
     *
     * @param {object} node
     * @param {boolean} attributes
     * @returns {boolean} whether the value can be kept
     */
    _keep(node, attributes) {
        if (this.#released || !this._watch(node, attributes)) return false;
        return this._scheduleExpiry();
    }

    /**
     * Observe the root of `node`, with its attributes when `attributes`, unless it is already. Only a
     * document or a fragment, such as a shadow root, is observed, since the page can't insert either into
     * another tree, and inserting a fragment's children gives a record in it.
     *
     * @param {object} node
     * @param {boolean} attributes
     * @returns {boolean} whether a value read from `node` can be kept: always with no check for changes,
     * and otherwise when its root is observed
     */
    _watch(node, attributes) {
        const watcher = this.#watcher;
        if (!watcher || this.#maxAgeMs === undefined) return true;
        const root = /** @type {Node} */ (ReflectApply(watcher.getRootNode, node, []));
        // 9 is `DOCUMENT_NODE` and 11 `DOCUMENT_FRAGMENT_NODE`, inlined like `outermost` in `sources/roots.js`
        const type = ReflectApply(watcher.nodeType, root, []);
        if (type !== 9 && type !== 11) return false;
        const observed = this.#roots.get(root);
        if (observed !== undefined && (observed || !attributes)) return true;
        this.#observer ??= new watcher.Observer((/** @type {MutationRecord[]} */ records) => this._onRecords(records));
        ReflectApply(watcher.observe, this.#observer, [root, treeOptions(attributes)]);
        this.#roots.set(root, attributes);
        return true;
    }

    /**
     * Schedule the drop of the values kept, unless it is already: at the end of the call stack for a max
     * age of 0 or `undefined`, after the max age for another number, never for `null`.
     *
     * @returns {boolean} whether values can be kept, which needs the timer function for the max age
     */
    _scheduleExpiry() {
        if (this.#expiring) return true;
        const maxAgeMs = this.#maxAgeMs;
        const { setTimeout, queueMicrotask } = this.#timers;
        if (maxAgeMs === 0 || maxAgeMs === undefined) {
            if (!queueMicrotask) return false;
            queueMicrotask(() => this._clear());
        } else if (maxAgeMs !== null) {
            if (!setTimeout) return false;
            this.#expiry = setTimeout(() => this._clear(), maxAgeMs);
        }
        this.#expiring = true;
        return true;
    }

    /**
     * Drop every value kept and stop watching. Disconnecting discards the records not yet delivered.
     */
    _clear() {
        this.#byNode.clear();
        this.#attributeReads.clear();
        this.#roots.clear();
        if (this.#watcher && this.#observer) ReflectApply(this.#watcher.disconnect, this.#observer, []);
        if (this.#expiry !== undefined) this.#timers.clearTimeout?.(this.#expiry);
        this.#expiry = undefined;
        this.#expiring = false;
    }
}
