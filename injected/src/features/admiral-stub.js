import ContentFeature from '../content-feature.js';
import { isBeingFramed } from '../utils.js';

/**
 * @typedef {(...args: any[]) => unknown} Callback
 */

/**
 * Defines a stub `window.admiral` before Admiral's bootstrap runs. Admiral's payload sees Admiral as already
 * loaded, with no ad blocker detected, and exits before it shows its adblock wall or loads anything else.
 *
 * Ensure this runs in the page world, so the page's scripts see the stub.
 */
export default class AdmiralStub extends ContentFeature {
    init() {
        if (isBeingFramed()) {
            return;
        }

        const noop = () => {};
        // `_loaded` reads as true for every key, which tells the payload an earlier copy of Admiral already ran.
        /** @type {Record<string, unknown>} */
        const state = { _loaded: new Proxy({}, { get: () => true }) };
        /** @type {Record<string, unknown[]>} */
        const fired = {
            'measure.detected': [{ adblocking: false, subscribed: false, whitelisted: false }],
            'targeting.ready': [{}],
        };
        const api = {
            /**
             * @param {string} key
             * @param {Callback} callback
             */
            cas(key, callback) {
                callback(state[key], key in state);
            },
            /**
             * @param {string} key
             * @param {unknown} callback
             */
            get(key, callback) {
                if (typeof callback === 'function') {
                    callback(state[key], key in state);
                }
            },
            /**
             * @param {string} key
             * @param {unknown} value
             * @param {unknown} callback
             */
            getOrSet(key, value, callback) {
                if (typeof callback === 'function') {
                    callback(key in state ? state[key] : value, key in state);
                }
            },
            /**
             * @param {string} event
             * @param {unknown} callback
             */
            after(event, callback) {
                const args = fired[event];
                if (args && typeof callback === 'function') {
                    callback(...args);
                }
            },
            /**
             * @param {string} event
             * @param {unknown} callback
             */
            once(event, callback) {
                api.after(event, callback);
            },
            /**
             * @param {unknown} callback
             */
            ready(callback) {
                if (typeof callback === 'function') {
                    callback();
                }
            },
            triggerEvent() {
                return Promise.resolve([]);
            },
            flushUsed() {
                return [];
            },
        };
        const commands = /** @type {Record<string, Callback>} */ (
            new Proxy(api, { get: (target, name) => (name in target ? Reflect.get(target, name) : noop) })
        );
        /**
         * @param {string} command
         * @param {...unknown} args
         */
        const stub = function (command, ...args) {
            try {
                return commands[command]?.(...args);
            } catch {
                return undefined;
            }
        };
        stub.loaded = true;
        stub.a = commands;

        this.defineProperty(window, 'admiral', {
            get: () => stub,
            set: noop,
            configurable: false,
            enumerable: true,
        });
    }
}
