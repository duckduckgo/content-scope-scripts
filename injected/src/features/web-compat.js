/**
 * @file Web Compatibility Feature
 * @see injected/docs/coding-guidelines.md for general patterns
 */
import ContentFeature from '../content-feature.js';
// eslint-disable-next-line no-redeclare
import { URL, Map as CapturedMap, getOwnPropertyDescriptor } from '../captured-globals.js';
import { DDGProxy, DDGReflect } from '../utils.js';
import { wrapToString, wrapFunction } from '../wrapper-utils.js';
/**
 * Fixes incorrect sizing value for outerHeight and outerWidth.
 * Note: Avoid hardcoding window geometry values - use calculations or config where possible.
 */
function windowSizingFix() {
    if (window.outerHeight !== 0 && window.outerWidth !== 0) {
        return;
    }
    window.outerHeight = window.innerHeight;
    window.outerWidth = window.innerWidth;
}

const MSG_WEB_SHARE = 'webShare';
const MSG_PERMISSIONS_QUERY = 'permissionsQuery';
const MSG_SCREEN_LOCK = 'screenLock';
const MSG_SCREEN_UNLOCK = 'screenUnlock';
const MSG_DEVICE_ENUMERATION = 'deviceEnumeration';
const MSG_PASSKEY_USED = 'passkeyUsed';
const MSG_PASSKEY_FAILED = 'passkeyFailed';
const MSG_APPLE_PAY_SDK_LOADED = 'applePaySdkLoaded';
const MSG_APPLE_PAY_PAYMENT_STARTED = 'applePayPaymentStarted';
const MSG_APPLE_PAY_PAYMENT_FINISHED = 'applePayPaymentFinished';
const CREDENTIAL_TYPE_PUBLIC_KEY = 'public-key';
const PASSKEY_ERROR_OTHER = 'Other';

function canShare(data) {
    if (typeof data !== 'object') return false;
    // Make an in-place shallow copy of the data
    data = Object.assign({}, data);
    // Delete undefined or null values
    for (const key of ['url', 'title', 'text', 'files']) {
        if (data[key] === undefined || data[key] === null) {
            delete data[key];
        }
    }
    // After pruning we should still have at least one of these
    if (!('url' in data) && !('title' in data) && !('text' in data)) return false;
    if ('files' in data) {
        if (!(Array.isArray(data.files) || data.files instanceof FileList)) return false;
        if (data.files.length > 0) return false; // File sharing is not supported at the moment
    }
    if ('title' in data && typeof data.title !== 'string') return false;
    if ('text' in data && typeof data.text !== 'string') return false;
    if ('url' in data) {
        if (typeof data.url !== 'string') return false;
        try {
            const url = new URL(data.url, location.href);
            if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
        } catch (err) {
            return false;
        }
    }
    return true;
}

// Shadowned class for PermissionStatus for use in shimming
// eslint-disable-next-line no-redeclare
class PermissionStatus extends EventTarget {
    #hasChangeListener = false;

    constructor(name, state) {
        super();
        this.name = name;
        this.state = state;
        this.onchange = null; // noop
    }

    get hasChangeListener() {
        return this.#hasChangeListener;
    }

    addEventListener(type, callback, options) {
        if (type === 'change') this.#hasChangeListener = true;
        super.addEventListener(type, callback, options);
    }
}

/**
 * Clean data before sending to the Android side
 * @returns {ShareRequestData}
 */
function cleanShareData(data) {
    /** @type {ShareRequestData} */
    const dataToSend = {};

    // only send the keys we care about
    for (const key of ['title', 'text', 'url']) {
        if (key in data) dataToSend[key] = data[key];
    }

    // clean url and handle relative links (e.g. if url is an empty string)
    if ('url' in data) {
        dataToSend.url = new URL(data.url, location.href).href;
    }

    // combine url and text into text if both are present
    if ('url' in dataToSend && 'text' in dataToSend) {
        dataToSend.text = `${dataToSend.text} ${dataToSend.url}`;
        delete dataToSend.url;
    }

    // if there's only title, create a dummy empty text
    if (!('url' in dataToSend) && !('text' in dataToSend)) {
        dataToSend.text = '';
    }
    return dataToSend;
}

export class WebCompat extends ContentFeature {
    /** @type {Promise<{failure?: {name: string, message: string}}> | null} */
    #activeShareRequest = null;

    /** @type {Promise<{failure?: {name: string, message: string}}> | null} */
    #activeScreenLockRequest = null;

    /** @type {Map<string, object>} */
    #webNotifications = new Map();

    /** @type {ReturnType<typeof setTimeout> | undefined} */
    #permissionPollingTimer;

    // Opt in to receive configuration updates from initial ping responses
    listenForConfigUpdates = true;

    init() {
        if (this.getFeatureSettingEnabled('windowSizing')) {
            windowSizingFix();
        }
        if (this.getFeatureSettingEnabled('navigatorCredentials')) {
            this.navigatorCredentialsFix();
        }
        if (this.getFeatureSettingEnabled('passkeyDetection')) {
            this.passkeyDetectionFix();
        }
        if (this.getFeatureSettingEnabled('safariObject')) {
            this.safariObjectFix();
        }
        if (this.getFeatureSettingEnabled('messageHandlers')) {
            this.messageHandlersFix();
        }
        if (this.getFeatureSettingEnabled('notification')) {
            this.notificationFix();
        }
        if (this.getFeatureSettingEnabled('webNotifications')) {
            this.webNotificationsFix();
        }
        if (this.getFeatureSettingEnabled('permissions')) {
            const settings = this.getFeatureSetting('permissions');
            this.permissionsFix(settings);
        }
        if (this.getFeatureSettingEnabled('cleanIframeValue')) {
            this.cleanIframeValue();
        }

        if (this.getFeatureSettingEnabled('mediaSession')) {
            this.mediaSessionFix();
        }

        if (this.getFeatureSettingEnabled('presentation')) {
            this.presentationFix();
        }

        if (this.getFeatureSettingEnabled('applePayPaymentRequest')) {
            this.applePayPaymentRequestFix();
        }

        if (this.getFeatureSettingEnabled('webShare')) {
            this.shimWebShare();
        }

        if (this.getFeatureSettingEnabled('screenLock')) {
            this.screenLockFix();
        }

        if (this.getFeatureSettingEnabled('modifyLocalStorage')) {
            this.modifyLocalStorage();
        }

        if (this.getFeatureSettingEnabled('modifyCookies')) {
            this.modifyCookies();
        }
        if (this.getFeatureSettingEnabled('enumerateDevices')) {
            this.deviceEnumerationFix();
        }
        // iOS only, on by default: it replaces the native user script iOS used to ship.
        if (this.platform.name === 'ios' && this.getFeatureSettingEnabled('fullscreenVideo', 'enabled')) {
            this.fullscreenVideoFix();
        }
        // Used by Android in the non adsjs version
        // This has to be enabled in the config for the injectName='android' now.
        if (this.getFeatureSettingEnabled('viewportWidthLegacy', 'disabled')) {
            this.viewportWidthFix();
        }
    }

    /**
     * Handle user preference updates when merged during initialization.
     * Re-applies viewport fixes if viewport configuration has changed.
     * Used in the injectName='android-adsjs' instead of 'viewportWidthLegacy' from init.
     * @param {object} _updatedConfig - The configuration with merged user preferences
     */
    onUserPreferencesMerged(_updatedConfig) {
        // Re-apply viewport width fix if viewport settings might have changed
        if (this.getFeatureSettingEnabled('viewportWidth')) {
            this.viewportWidthFix();
        }
    }

    /**
     * Shim Web Share API in Android WebView
     * Note: Always verify API existence before shimming
     */
    shimWebShare() {
        if (typeof navigator.canShare === 'function' || typeof navigator.share === 'function') return;

        this.defineProperty(Navigator.prototype, 'canShare', {
            configurable: true,
            enumerable: true,
            writable: true,
            value: canShare,
        });

        this.defineProperty(Navigator.prototype, 'share', {
            configurable: true,
            enumerable: true,
            writable: true,
            value: async (data) => {
                if (!canShare(data)) return Promise.reject(new TypeError('Invalid share data'));
                if (this.#activeShareRequest) {
                    return Promise.reject(new DOMException('Share already in progress', 'InvalidStateError'));
                }
                if (!navigator.userActivation.isActive) {
                    return Promise.reject(new DOMException('Share must be initiated by a user gesture', 'InvalidStateError'));
                }

                const dataToSend = cleanShareData(data);
                this.#activeShareRequest = this.request(MSG_WEB_SHARE, dataToSend);
                let resp;
                try {
                    resp = await this.#activeShareRequest;
                } catch (err) {
                    throw new DOMException(err.message, 'DataError');
                } finally {
                    this.#activeShareRequest = null;
                }

                if (resp.failure) {
                    switch (resp.failure.name) {
                        case 'AbortError':
                        case 'NotAllowedError':
                        case 'DataError':
                            throw new DOMException(resp.failure.message, resp.failure.name);
                        default:
                            throw new DOMException(resp.failure.message, 'DataError');
                    }
                }
            },
        });
    }

    /**
     * Notification fix for adding missing API for Android WebView.
     */
    notificationFix() {
        if (window.Notification) {
            return;
        }

        // Expose the API
        // window.Notification polyfill is intentionally incompatible with DOM lib types
        const NotificationConstructor = function Notification() {
            throw new TypeError("Failed to construct 'Notification': Illegal constructor");
        };

        const wrappedNotification = wrapToString(
            NotificationConstructor,
            NotificationConstructor,
            'function Notification() { [native code] }',
        );

        this.defineProperty(window, 'Notification', {
            value: wrappedNotification,
            writable: true,
            configurable: true,
            enumerable: false,
        });

        this.defineProperty(window.Notification, 'permission', {
            value: 'denied',
            writable: false,
            configurable: true,
            enumerable: true,
        });

        this.defineProperty(window.Notification, 'maxActions', {
            get: () => 2,
            configurable: true,
            enumerable: true,
        });

        const requestPermissionFunc = function requestPermission() {
            return Promise.resolve('denied');
        };

        const wrappedRequestPermission = wrapToString(
            requestPermissionFunc,
            requestPermissionFunc,
            'function requestPermission() { [native code] }',
        );

        this.defineProperty(window.Notification, 'requestPermission', {
            value: wrappedRequestPermission,
            writable: true,
            configurable: true,
            enumerable: true,
        });
    }

    /**
     * Web Notifications polyfill that communicates with native code for permission
     * management and notification display.
     */
    webNotificationsFix() {
        // Notification API is not supported in insecure contexts
        if (!globalThis.isSecureContext) {
            return;
        }

        // eslint-disable-next-line @typescript-eslint/no-this-alias
        const feature = this;

        // Check nativeEnabled setting - when false, install polyfill but skip native calls and return 'denied'
        const settings = this.getFeatureSetting('webNotifications') || {};
        const nativeEnabled = settings.nativeEnabled !== false;

        // Wrap native calls - no-op when nativeEnabled is false
        const nativeNotify = nativeEnabled ? (name, data) => feature.notify(name, data) : () => {};
        const nativeRequest = nativeEnabled ? (name, data) => feature.request(name, data) : () => Promise.resolve({ permission: 'denied' });
        const nativeSubscribe = nativeEnabled ? (name, cb) => feature.subscribe(name, cb) : () => () => {};
        // Permission is 'default' when enabled (not yet determined), 'denied' when disabled
        /** @type {NotificationPermission} */
        let permission = nativeEnabled ? 'default' : 'denied';

        /**
         * NotificationPolyfill - replaces the native Notification API
         */
        class NotificationPolyfill {
            /** @type {string} */
            #id;
            /** @type {string} */
            title;
            /** @type {string} */
            body;
            /** @type {string} */
            icon;
            /** @type {string} */
            tag;
            /** @type {any} */
            data;

            // Event handlers
            /** @type {((this: Notification, ev: Event) => any) | null} */
            onclick = null;
            /** @type {((this: Notification, ev: Event) => any) | null} */
            onclose = null;
            /** @type {((this: Notification, ev: Event) => any) | null} */
            onerror = null;
            /** @type {((this: Notification, ev: Event) => any) | null} */
            onshow = null;

            /**
             * @returns {'default' | 'denied' | 'granted'}
             */
            static get permission() {
                return permission;
            }

            /**
             * @param {NotificationPermissionCallback} [deprecatedCallback]
             * @returns {Promise<NotificationPermission>}
             */
            static async requestPermission(deprecatedCallback) {
                try {
                    const result = await nativeRequest('requestPermission', {});
                    const resultPermission = /** @type {NotificationPermission} */ (result?.permission || 'denied');
                    // Update cached permission so Notification.permission getter reflects new state
                    permission = resultPermission;
                    if (deprecatedCallback) {
                        deprecatedCallback(resultPermission);
                    }
                    return resultPermission;
                } catch (e) {
                    // On error, set permission to denied
                    permission = 'denied';
                    if (deprecatedCallback) {
                        deprecatedCallback('denied');
                    }
                    return 'denied';
                }
            }

            /**
             * @returns {number}
             */
            static get maxActions() {
                return 2;
            }

            /**
             * @param {string} title
             * @param {NotificationOptions} [options]
             */
            constructor(title, options = {}) {
                this.#id = crypto.randomUUID();
                this.title = String(title);
                this.body = options.body ? String(options.body) : '';
                this.icon = options.icon ? String(options.icon) : '';
                this.tag = options.tag ? String(options.tag) : '';
                this.data = options.data;

                feature.#webNotifications.set(this.#id, this);

                nativeNotify('showNotification', {
                    id: this.#id,
                    title: this.title,
                    body: this.body,
                    icon: this.icon,
                    tag: this.tag,
                });
            }

            close() {
                // Guard against multiple close() calls - only fire onclose once
                if (!feature.#webNotifications.has(this.#id)) {
                    return;
                }
                nativeNotify('closeNotification', { id: this.#id });
                // Remove from map BEFORE firing onclose to prevent duplicate events from native
                feature.#webNotifications.delete(this.#id);
                // Fire onclose handler after cleanup
                if (typeof this.onclose === 'function') {
                    try {
                        // @ts-expect-error - NotificationPolyfill doesn't fully implement Notification interface
                        this.onclose(new Event('close'));
                    } catch (e) {
                        // Error in event handler - silently ignore
                    }
                }
            }
        }

        // Wrap the constructor
        const wrappedNotification = wrapFunction(NotificationPolyfill, NotificationPolyfill);

        // Wrap static methods
        const wrappedRequestPermission = wrapToString(
            NotificationPolyfill.requestPermission.bind(NotificationPolyfill),
            NotificationPolyfill.requestPermission,
            'function requestPermission() { [native code] }',
        );

        // Subscribe to notification events from native
        nativeSubscribe('notificationEvent', (data) => {
            const notification = this.#webNotifications.get(data.id);
            if (!notification) return;

            const eventName = `on${data.event}`;
            if (typeof notification[eventName] === 'function') {
                try {
                    notification[eventName](new Event(data.event));
                } catch (e) {
                    // Error in event handler - silently ignore
                }
            }

            // Clean up on close event
            if (data.event === 'close') {
                this.#webNotifications.delete(data.id);
            }
        });

        // Define the Notification property on globalThis
        this.defineProperty(globalThis, 'Notification', {
            value: wrappedNotification,
            writable: true,
            configurable: true,
            enumerable: false,
        });

        // Define permission getter
        this.defineProperty(globalThis.Notification, 'permission', {
            get: () => permission,
            configurable: true,
            enumerable: true,
        });

        // Define maxActions getter
        this.defineProperty(globalThis.Notification, 'maxActions', {
            get: () => 2,
            configurable: true,
            enumerable: true,
        });

        // Define requestPermission
        this.defineProperty(globalThis.Notification, 'requestPermission', {
            value: wrappedRequestPermission,
            writable: true,
            configurable: true,
            enumerable: true,
        });
    }

    cleanIframeValue() {
        function cleanValueData(val) {
            const clone = Object.assign({}, val);
            const deleteKeys = ['iframeProto', 'iframeData', 'remap'];
            for (const key of deleteKeys) {
                if (key in clone) {
                    delete clone[key];
                }
            }
            val.iframeData = clone;
            return val;
        }

        window.XMLHttpRequest.prototype.send = new Proxy(window.XMLHttpRequest.prototype.send, {
            apply(target, thisArg, args) {
                const body = args[0];
                const cleanKey = 'bi_wvdp';
                if (body && typeof body === 'string' && body.includes(cleanKey)) {
                    const parts = body.split('&').map((part) => {
                        return part.split('=');
                    });
                    if (parts.length > 0) {
                        parts.forEach((part) => {
                            if (part[0] === cleanKey) {
                                const val = JSON.parse(decodeURIComponent(part[1]));
                                part[1] = encodeURIComponent(JSON.stringify(cleanValueData(val)));
                            }
                        });
                        args[0] = parts
                            .map((part) => {
                                return part.join('=');
                            })
                            .join('&');
                    }
                }
                return Reflect.apply(target, thisArg, args);
            },
        });
    }

    /**
     * Handles permission query with native messaging support.
     * @param {Object} query - The permission query object
     * @param {Object} settings - The permission settings
     * @returns {Promise<PermissionStatus|null>} - Returns PermissionStatus if handled, null to fall through
     */
    async handlePermissionQuery(query, settings) {
        if (!query?.name || !settings?.supportedPermissions?.[query.name]?.native) {
            return null;
        }

        try {
            const permSetting = settings.supportedPermissions[query.name];
            const returnName = permSetting.name || query.name;
            const response = await this.messaging.request(MSG_PERMISSIONS_QUERY, query);
            const returnStatus = response.state || 'prompt';
            return new PermissionStatus(returnName, returnStatus);
        } catch (err) {
            return null; // Fall through to original method
        }
    }

    /**
     * Polls native messaging once per second (up to 30s) to detect when a
     * permission was granted/denied by the user, so the PermissionStatus change
     * event can be dispatched.
     *
     * Since there is a performance impact with polling:
     * - Only one polling timer runs at a time.
     * - Ticks are skipped until a change listener is registered.
     * - Chained setTimeout used instead of setInterval, in case the permission
     *   query message response takes longer than one second, since otherwise a
     *   change event could be dispatched twice accidentally.
     *
     * @param {PermissionStatus} status
     * @param {Object} query
     */
    pollForPermissionChange(status, query) {
        if (this.#permissionPollingTimer) {
            return;
        }

        let remaining = 30;
        const tick = async () => {
            // Check for a change in status, pass it on to the listener(s)
            // if found.
            let statusChanged = false;
            if (status.hasChangeListener || typeof status.onchange === 'function') {
                try {
                    const { state } = await this.messaging.request(MSG_PERMISSIONS_QUERY, query);
                    if (state && state !== 'prompt') {
                        status.state = state;
                        status.dispatchEvent(new Event('change'));
                        if (typeof status.onchange === 'function') {
                            try {
                                status.onchange(new Event('change'));
                            } catch (e) {
                                /* Ignore errors in handler */
                            }
                        }
                        statusChanged = true;
                    }
                } catch {
                    /* Ignore */
                }
            }

            // Try again in a second unless the 30 seconds are up, or the
            // permission status has already changed.
            if (!statusChanged && remaining-- > 0) {
                this.#permissionPollingTimer = setTimeout(tick, 1000);
            } else {
                this.#permissionPollingTimer = undefined;
            }
        };
        this.#permissionPollingTimer = setTimeout(tick, 1000);
    }

    permissionsPresentFix(settings) {
        const originalQuery = window.navigator.permissions.query;
        if (typeof originalQuery !== 'function') {
            return;
        }
        const wrappedQuery = new Proxy(originalQuery, {
            apply: async (target, thisArg, args) => {
                this.addDebugFlag();

                const query = args[0];

                // Only attempt to handle if query is valid and permission is marked as native
                if (query?.name && settings?.supportedPermissions?.[query.name]?.native) {
                    // Try to handle with native messaging
                    const result = await this.handlePermissionQuery(query, settings);
                    if (result) {
                        if (result.state === 'prompt') {
                            // Ensure the PermissionStatus change event fires
                            // after the user grants/denies the permission.
                            this.pollForPermissionChange(result, query);
                        }
                        return result;
                    }
                }

                // Fall through to original method for all other cases
                return Reflect.apply(target, thisArg, args);
            },
        });
        // Reflect.set returns false instead of throwing when `query` is read-only, as the iOS site
        // permission features leave it. The other webCompat fixes in init() still run.
        Reflect.set(window.navigator.permissions, 'query', wrappedQuery);
    }

    /**
     * Adds missing permissions API for Android WebView.
     */
    permissionsFix(settings) {
        if (window.navigator.permissions) {
            if (this.getFeatureSettingEnabled('permissionsPresent')) {
                this.permissionsPresentFix(settings);
            }
            return;
        }
        const permissions = {};
        permissions.query = new Proxy(
            async (query) => {
                this.addDebugFlag();

                // Validate required arguments
                if (!query) {
                    throw new TypeError("Failed to execute 'query' on 'Permissions': 1 argument required, but only 0 present.");
                }
                if (!query.name) {
                    throw new TypeError(
                        "Failed to execute 'query' on 'Permissions': Failed to read the 'name' property from 'PermissionDescriptor': Required member is undefined.",
                    );
                }
                // Don't bypass - all supportedPermissions need handling, including non-native with name overrides
                if (!settings.supportedPermissions || !(query.name in settings.supportedPermissions)) {
                    throw new TypeError(
                        `Failed to execute 'query' on 'Permissions': Failed to read the 'name' property from 'PermissionDescriptor': The provided value '${query.name}' is not a valid enum value of type PermissionName.`,
                    );
                }

                // Try to handle with native messaging
                const result = await this.handlePermissionQuery(query, settings);
                if (result) {
                    return result;
                }

                // Fall back to default behavior
                const permSetting = settings.supportedPermissions[query.name];
                // Use custom permission name if configured, else original query name
                const returnName = permSetting.name || query.name;
                const returnStatus = settings.permissionResponse || 'prompt';
                return Promise.resolve(new PermissionStatus(returnName, returnStatus));
            },
            {
                get(target, name) {
                    return Reflect.get(target, name);
                },
            },
        );
        // Expose the API
        // @ts-expect-error window.navigator isn't assignable
        window.navigator.permissions = permissions;
    }

    /**
     * Fixes screen lock/unlock APIs for Android WebView.
     * Uses wrapProperty to match original property descriptors.
     */
    screenLockFix() {
        const validOrientations = [
            'any',
            'natural',
            'landscape',
            'portrait',
            'portrait-primary',
            'portrait-secondary',
            'landscape-primary',
            'landscape-secondary',
            'unsupported',
        ];

        this.wrapProperty(globalThis.ScreenOrientation.prototype, 'lock', {
            value: async (requestedOrientation) => {
                if (!requestedOrientation) {
                    return Promise.reject(
                        new TypeError("Failed to execute 'lock' on 'ScreenOrientation': 1 argument required, but only 0 present."),
                    );
                }
                if (!validOrientations.includes(requestedOrientation)) {
                    return Promise.reject(
                        new TypeError(
                            `Failed to execute 'lock' on 'ScreenOrientation': The provided value '${requestedOrientation}' is not a valid enum value of type OrientationLockType.`,
                        ),
                    );
                }
                if (this.#activeScreenLockRequest) {
                    return Promise.reject(new DOMException('Screen lock already in progress', 'AbortError'));
                }

                this.#activeScreenLockRequest = this.messaging.request(MSG_SCREEN_LOCK, { orientation: requestedOrientation });
                let resp;
                try {
                    resp = await this.#activeScreenLockRequest;
                } catch (err) {
                    throw new DOMException(err.message, 'DataError');
                } finally {
                    this.#activeScreenLockRequest = null;
                }

                if (resp.failure) {
                    switch (resp.failure.name) {
                        case 'TypeError':
                            return Promise.reject(new TypeError(resp.failure.message));
                        case 'InvalidStateError':
                            return Promise.reject(new DOMException(resp.failure.message, resp.failure.name));
                        default:
                            return Promise.reject(new DOMException(resp.failure.message, 'DataError'));
                    }
                }

                return Promise.resolve();
            },
        });

        this.wrapProperty(globalThis.ScreenOrientation.prototype, 'unlock', {
            value: () => {
                void this.messaging.request(MSG_SCREEN_UNLOCK, {});
            },
        });
    }

    /**
     * Add missing navigator.credentials API
     */
    navigatorCredentialsFix() {
        try {
            if ('credentials' in navigator && 'get' in navigator.credentials) {
                return;
            }
            const value = {
                get() {
                    return Promise.reject(new Error());
                },
            };
            // TODO: original property is an accessor descriptor
            this.defineProperty(Navigator.prototype, 'credentials', {
                value,
                configurable: true,
                enumerable: true,
                writable: true,
            });
        } catch {
            // Ignore exceptions that could be caused by conflicting with other extensions
        }
    }

    /**
     * Detects usage of WebAuthn passkeys (`navigator.credentials.get`/`.create` called
     * with a `publicKey` option) and notifies the native layer, purely for pixelling
     * purposes. This never mediates, delays, or alters the credential ceremony itself:
     * the original method is always invoked with the original arguments and its return
     * value (a promise) is returned to the page completely unmodified. We only attach a
     * side-channel observer to that promise to detect a successful outcome.
     *
     * This is intentionally a much lighter touch than `AutofillPasskeys`
     * (autofill-passkeys.js), which fully mediates conditional requests to drive a
     * custom credential-picker UI. Here there is no UI to replace (the platform already
     * shows its own native passkey prompt), so we only need to observe, not intercept.
     */
    passkeyDetectionFix() {
        try {
            if (
                typeof CredentialsContainer === 'undefined' ||
                !navigator.credentials ||
                !(navigator.credentials instanceof CredentialsContainer) ||
                typeof navigator.credentials.get !== 'function'
            ) {
                return;
            }
            const proto = CredentialsContainer.prototype;
            this.wrapPasskeyMethod(proto, 'get');
            this.wrapPasskeyMethod(proto, 'create');
        } catch {
            // Ignore exceptions that could be caused by conflicting with other extensions
        }
    }

    /**
     * Wraps a single CredentialsContainer method (`get` or `create`) so that WebAuthn
     * (`publicKey`) calls are observed without changing behaviour.
     * @param {object} proto
     * @param {'get'|'create'} methodName
     */
    wrapPasskeyMethod(proto, methodName) {
        // eslint-disable-next-line @typescript-eslint/no-this-alias
        const feature = this;
        this.wrapMethod(proto, methodName, function (originalFn, ...args) {
            // Always call through with the original arguments/receiver first: the page
            // must see exactly the same behaviour, return value, and timing as native.
            const result = originalFn.apply(this, args);
            try {
                const options = args[0];
                if (options && typeof options === 'object' && options.publicKey && result && typeof result.then === 'function') {
                    void feature.observePasskeyResult(result, methodName);
                }
            } catch {
                // Never let a bug in detection surface as a page-visible error.
            }
            return result;
        });
    }

    /**
     * Observes (without consuming or altering) the outcome of a passkey ceremony and
     * notifies native with `passkeyUsed` when it resolves with a public-key credential,
     * or `passkeyFailed` when it rejects. Runs as a fire-and-forget derived promise
     * chain - it never affects the promise/value returned to the page.
     * @param {Promise<Credential | null>} resultPromise
     * @param {'get'|'create'} type
     */
    async observePasskeyResult(resultPromise, type) {
        /** @type {Credential | null} */
        let credential;
        try {
            credential = await resultPromise;
        } catch (e) {
            // A rejection means no passkey was used (cancellation, no matching credential,
            // or a platform/credential-manager failure). Only the sanitized error *name* is
            // sent to native; the error message and page-supplied options never leave the
            // page context.
            const error = this.sanitizePasskeyErrorName(e);
            try {
                this.notify(MSG_PASSKEY_FAILED, { type, error });
            } catch {
                // Messaging must never affect the page.
            }
            return;
        }
        try {
            if (credential && credential.type === CREDENTIAL_TYPE_PUBLIC_KEY) {
                this.notify(MSG_PASSKEY_USED, { type });
            }
        } catch {
            // Ignore exceptions - this must never affect the page.
        }
    }

    /**
     * Reduces a rejected passkey ceremony error to a bounded, non-identifying name.
     * Only a known DOMException name is forwarded; anything else (including non-Error
     * rejections) becomes 'Other'. The error message is intentionally never used.
     * @param {unknown} error
     * @returns {import('../types/web-compat.js').PasskeyFailedParams['error']}
     */
    sanitizePasskeyErrorName(error) {
        try {
            const name = /** @type {{ name?: unknown }} */ (error)?.name;
            // Deliberately use a switch rather than page-replaceable lookup helpers such
            // as Array.prototype.includes. The page controls AbortSignal.reason and can
            // otherwise influence the rejection object.
            switch (name) {
                case 'NotAllowedError':
                case 'SecurityError':
                case 'NotSupportedError':
                case 'InvalidStateError':
                case 'ConstraintError':
                case 'AbortError':
                case 'UnknownError':
                case 'EncodingError':
                case 'NotReadableError':
                case 'TypeError':
                    return name;
                default:
                    return PASSKEY_ERROR_OTHER;
            }
        } catch {
            // A page-controlled rejection can expose a throwing `name` getter.
            return PASSKEY_ERROR_OTHER;
        }
    }

    safariObjectFix() {
        try {
            // @ts-expect-error https://app.asana.com/0/1201614831475344/1203979574128023/f
            if (window.safari) {
                return;
            }
            this.defineProperty(window, 'safari', {
                value: {},
                writable: true,
                configurable: true,
                enumerable: true,
            });
            // @ts-expect-error https://app.asana.com/0/1201614831475344/1203979574128023/f
            this.defineProperty(window.safari, 'pushNotification', {
                value: {},
                configurable: true,
                enumerable: true,
            });
            // @ts-expect-error https://app.asana.com/0/1201614831475344/1203979574128023/f
            this.defineProperty(window.safari.pushNotification, 'toString', {
                value: () => {
                    return '[object SafariRemoteNotification]';
                },
                configurable: true,
                enumerable: true,
            });
            class SafariRemoteNotificationPermission {
                constructor() {
                    this.deviceToken = null;
                    this.permission = 'denied';
                }
            }
            // @ts-expect-error https://app.asana.com/0/1201614831475344/1203979574128023/f
            this.defineProperty(window.safari.pushNotification, 'permission', {
                value: () => {
                    return new SafariRemoteNotificationPermission();
                },
                configurable: true,
                enumerable: true,
            });
            // @ts-expect-error https://app.asana.com/0/1201614831475344/1203979574128023/f
            this.defineProperty(window.safari.pushNotification, 'requestPermission', {
                value: (_name, _domain, _options, callback) => {
                    if (typeof callback === 'function') {
                        callback(new SafariRemoteNotificationPermission());
                        return;
                    }
                    const reason = "Invalid 'callback' value passed to safari.pushNotification.requestPermission(). Expected a function.";
                    throw new Error(reason);
                },
                configurable: true,
                enumerable: true,
            });
        } catch {
            // Ignore exceptions that could be caused by conflicting with other extensions
        }
    }

    mediaSessionFix() {
        try {
            if (window.navigator.mediaSession && this.injectName !== 'integration') {
                return;
            }

            class MyMediaSession {
                metadata = null;
                /** @type {MediaSession['playbackState']} */
                playbackState = 'none';

                setActionHandler() {}
                async setCameraActive() {}
                async setMicrophoneActive() {}
                setPositionState() {}
            }

            this.shimInterface('MediaSession', MyMediaSession, {
                disallowConstructor: true,
                allowConstructorCall: false,
                wrapToString: true,
            });
            this.shimProperty(Navigator.prototype, 'mediaSession', new MyMediaSession(), true);

            this.shimInterface(
                'MediaMetadata',
                class {
                    constructor(metadata = {}) {
                        this.title = metadata.title;
                        this.artist = metadata.artist;
                        this.album = metadata.album;
                        this.artwork = metadata.artwork;
                    }
                },
                {
                    disallowConstructor: false,
                    allowConstructorCall: false,
                    wrapToString: true,
                },
            );
        } catch {
            // Ignore exceptions that could be caused by conflicting with other extensions
        }
    }

    presentationFix() {
        try {
            // @ts-expect-error due to: Property 'presentation' does not exist on type 'Navigator'
            if (window.navigator.presentation && this.injectName !== 'integration') {
                return;
            }

            const MyPresentation = class {
                get defaultRequest() {
                    return null;
                }

                get receiver() {
                    return null;
                }
            };

            // @ts-expect-error Presentation API is still experimental, TS types are missing
            this.shimInterface('Presentation', MyPresentation, {
                disallowConstructor: true,
                allowConstructorCall: false,
                wrapToString: true,
            });

            this.shimInterface(
                // @ts-expect-error Presentation API is still experimental, TS types are missing
                'PresentationAvailability',
                class {
                    // class definition is empty because there's no way to get an instance of it anyways
                },
                {
                    disallowConstructor: true,
                    allowConstructorCall: false,
                    wrapToString: true,
                },
            );

            this.shimInterface(
                // @ts-expect-error Presentation API is still experimental, TS types are missing
                'PresentationRequest',
                class {
                    // class definition is empty because there's no way to get an instance of it anyways
                },
                {
                    disallowConstructor: true,
                    allowConstructorCall: false,
                    wrapToString: true,
                },
            );

            /** TODO: add shims for other classes in the Presentation API:
             * PresentationConnection,
             * PresentationReceiver,
             * PresentationConnectionList,
             * PresentationConnectionAvailableEvent,
             * PresentationConnectionCloseEvent
             */

            // @ts-expect-error Presentation API is still experimental, TS types are missing
            this.shimProperty(Navigator.prototype, 'presentation', new MyPresentation(), true);
        } catch {
            // Ignore exceptions that could be caused by conflicting with other extensions
        }
    }

    /**
     * Lets Apple's Apple Pay JS SDK handle Apple Pay payments that a page makes with the Payment Request API.
     *
     * WebKit exposes `PaymentRequest` only together with native Apple Pay, which third-party browsers don't get.
     * Apple's SDK (`https://applepay.cdn-apple.com/jsapi/…/apple-pay-sdk.js`) replaces `ApplePaySession` with its
     * Scan Code with iPhone flow, but it takes over the Payment Request API only by wrapping an existing `PaymentRequest`.
     * Without one, a page that uses the Payment Request API fails with a `ReferenceError`.
     *
     * This adds a minimal `PaymentRequest` just before the SDK script runs, so the SDK routes Apple Pay to its own flow.
     * It also adds `PaymentRequestUpdateEvent`, which the SDK constructs when the user changes the card, coupon code,
     * shipping contact or shipping method on the iPhone.
     * For any other payment method, `show()` rejects with `NotSupportedError`, as a browser does for a method it doesn't support.
     * Pages that don't load the SDK keep their `window` unchanged.
     */
    applePayPaymentRequestFix() {
        if (!globalThis.isSecureContext || 'PaymentRequest' in globalThis || 'ApplePaySession' in globalThis) {
            return;
        }

        /**
         * `instanceof` also matches scripts in XHTML documents, where `nodeName` is lowercase, and skips SVG scripts.
         * `src` is an empty string for an inline script.
         * @param {Node} node
         */
        const isApplePaySDK = (node) => node instanceof HTMLScriptElement && node.src.startsWith('https://applepay.cdn-apple.com/jsapi/');

        const installPaymentRequest = () => {
            if ('PaymentRequest' in globalThis) {
                return;
            }
            const MyPaymentRequest = class extends EventTarget {
                /**
                 * @param {...any} args - method data and payment details
                 */
                constructor(...args) {
                    if (args.length < 2) {
                        throw new TypeError(`Failed to construct 'PaymentRequest': 2 arguments required, but only ${args.length} present.`);
                    }
                    super();
                    this.id = args[1]?.id ?? crypto.randomUUID();
                }

                show() {
                    return Promise.reject(new DOMException('The payment method is not supported.', 'NotSupportedError'));
                }

                abort() {
                    return Promise.resolve();
                }

                canMakePayment() {
                    return Promise.resolve(false);
                }
            };
            // @ts-expect-error The shim implements only the part of PaymentRequest that Apple's SDK and pages use
            this.shimInterface('PaymentRequest', MyPaymentRequest, {
                disallowConstructor: false,
                allowConstructorCall: false,
                wrapToString: true,
            });

            if ('PaymentRequestUpdateEvent' in globalThis) {
                return;
            }
            // Apple's SDK sets its own updateWith on each event it constructs, so the default only needs to exist.
            const MyPaymentRequestUpdateEvent = class extends Event {
                /**
                 * @param {Promise<PaymentDetailsUpdate> | PaymentDetailsUpdate} _detailsPromise
                 */
                updateWith(_detailsPromise) {}
            };
            this.shimInterface('PaymentRequestUpdateEvent', MyPaymentRequestUpdateEvent, {
                disallowConstructor: false,
                allowConstructorCall: false,
                wrapToString: true,
            });
        };

        const observer = new MutationObserver((records) => {
            for (const record of records) {
                for (const node of record.addedNodes) {
                    if (isApplePaySDK(node)) {
                        observer.disconnect();
                        installPaymentRequest();
                        // The SDK sets its ApplePaySession when its script runs, which is before `load` fires.
                        // A capture listener on `document` runs before the page's own `load` listeners on the script.
                        // `load` events of elements don't reach `window`.
                        const onLoad = (/** @type {Event} */ event) => {
                            if (event.target !== node) return;
                            document.removeEventListener('load', onLoad, true);
                            this.observeApplePayPayments();
                        };
                        document.addEventListener('load', onLoad, true);
                        return;
                    }
                }
            }
        });
        observer.observe(document, { childList: true, subtree: true });
    }

    /**
     * Tells native that Apple's Apple Pay SDK loaded, and when each Apple Pay payment starts and how it ends,
     * for pixels only.
     *
     * The SDK builds every payment on its `ApplePaySession`, Payment Request API payments included: their `show()`
     * calls `begin('payreqapi')` on a new session. The SDK sets `begin`, `completePayment` and `oncancel` on each
     * instance, not on the prototype, so this replaces the SDK's `ApplePaySession` with a subclass that wraps them
     * on each new instance.
     *
     * Only the API the page used and the result go to native. Merchant data, amounts and page data never do.
     * The page sees the same behavior, return values and exceptions as without this.
     */
    observeApplePayPayments() {
        const SDKApplePaySession = globalThis.ApplePaySession;
        if (typeof SDKApplePaySession !== 'function') {
            return;
        }

        /**
         * @param {() => void} send
         */
        const notify = (send) => {
            try {
                send();
            } catch {
                // Messaging must never affect the page.
            }
        };
        /** @param {import('../types/web-compat.js').ApplePayPaymentStartedParams} params */
        const notifyStarted = (params) => notify(() => this.notify(MSG_APPLE_PAY_PAYMENT_STARTED, params));
        /** @param {import('../types/web-compat.js').ApplePayPaymentFinishedParams} params */
        const notifyFinished = (params) => notify(() => this.notify(MSG_APPLE_PAY_PAYMENT_FINISHED, params));

        /**
         * @param {any} session - an instance of the SDK's ApplePaySession
         */
        const observeSession = (session) => {
            const begin = session.begin;
            const completePayment = session.completePayment;
            if (typeof begin !== 'function' || typeof completePayment !== 'function') {
                return;
            }
            /** @type {import('../types/web-compat.js').ApplePayPaymentStartedParams['api']} */
            let api = 'applePaySession';

            let cancelReported = false;

            session.begin = wrapToString(function (/** @type {any[]} */ ...args) {
                api = args[0] === 'payreqapi' ? 'paymentRequest' : 'applePaySession';
                let result;
                try {
                    result = begin.apply(this, args);
                } catch (e) {
                    // For example, the page already has an active payment session.
                    notifyFinished({ api, result: 'error' });
                    throw e;
                }
                cancelReported = false;
                notifyStarted({ api });
                return result;
            }, begin);

            session.completePayment = wrapToString(function (/** @type {any[]} */ ...args) {
                let succeeded = false;
                try {
                    // The page passes a status code, or an object with a status.
                    const update = args[0];
                    const status = update !== null && typeof update === 'object' ? update.status : update;
                    succeeded = status === SDKApplePaySession.STATUS_SUCCESS;
                } catch {
                    // A page-controlled `status` getter can throw.
                }
                // A call that throws completed nothing, so it reports nothing.
                const result = completePayment.apply(this, args);
                // A retried payment completes more than once: with a failure, then with the final status.
                notifyFinished({ api, result: succeeded ? 'success' : 'failure' });
                return result;
            }, completePayment);

            // The SDK calls `oncancel` when the user closes the Apple Pay code, or the page aborts the session.
            // Only an own writable data property is wrapped, as the SDK has today. If the SDK stores `oncancel` in
            // any other way, wrapping it could hide the page's handler from the SDK, so it stays unchanged.
            const descriptor = getOwnPropertyDescriptor(session, 'oncancel');
            if (!descriptor || !('value' in descriptor) || !descriptor.writable || !descriptor.configurable) {
                return;
            }
            let onCancel = descriptor.value;
            // Each page handler gets its own wrapper that always calls that handler. A page that saves `oncancel` and
            // calls it from its next handler then reaches its earlier handler, as it does without the wrapper.
            const wrapperForHandler = new CapturedMap();
            const handlerForWrapper = new CapturedMap();
            /** @param {Function} handler */
            const wrap = (handler) => {
                let wrapper = wrapperForHandler.get(handler);
                if (!wrapper) {
                    wrapper = wrapToString(function (/** @type {any[]} */ ...args) {
                        // A cancel passes through every wrapper of a handler chain, but is one cancel.
                        if (!cancelReported) {
                            cancelReported = true;
                            notifyFinished({ api, result: 'cancel' });
                        }
                        return handler.apply(this, args);
                    }, handler);
                    wrapperForHandler.set(handler, wrapper);
                    handlerForWrapper.set(wrapper, handler);
                }
                return wrapper;
            };
            Object.defineProperty(session, 'oncancel', {
                configurable: true,
                enumerable: descriptor.enumerable,
                get: () => (typeof onCancel === 'function' ? wrap(onCancel) : onCancel),
                set: (value) => {
                    // A wrapper that the page sets back stands for the page's own handler.
                    onCancel = handlerForWrapper.get(value) ?? value;
                },
            });
        };

        const ApplePaySession = class extends SDKApplePaySession {
            /**
             * @param {...any} args - the version and the payment request
             */
            constructor(...args) {
                super(...args);
                try {
                    observeSession(this);
                } catch {
                    // Never let a bug in reporting surface as a page-visible error.
                }
            }
        };
        globalThis.ApplePaySession = wrapToString(ApplePaySession, SDKApplePaySession);
        notify(() => this.notify(MSG_APPLE_PAY_SDK_LOADED, {}));
    }

    /**
     * Support for modifying localStorage entries
     */
    modifyLocalStorage() {
        /** @type {import('@duckduckgo/privacy-configuration/schema/features/webcompat').WebCompatSettings['modifyLocalStorage']} */
        const settings = this.getFeatureSetting('modifyLocalStorage');

        if (!settings || !settings.changes) return;

        settings.changes.forEach((change) => {
            if (change.action === 'delete') {
                localStorage.removeItem(change.key);
            }
        });
    }

    /**
     * Support for modifying cookies
     */
    modifyCookies() {
        /** @type {import('@duckduckgo/privacy-configuration/schema/features/webcompat').WebCompatSettings['modifyCookies']} */
        const settings = this.getFeatureSetting('modifyCookies');

        if (!settings || !settings.changes) return;

        settings.changes.forEach((change) => {
            if (change.action === 'delete') {
                const pathValue = change.path ? `; path=${change.path}` : '';
                const domainValue = change.domain ? `; domain=${change.domain}` : '';
                document.cookie = `${change.key}=; expires=Thu, 01 Jan 1970 00:00:00 GMT${pathValue}${domainValue}`;
            }
        });
    }

    /**
     * Support for proxying `window.webkit.messageHandlers`
     */
    messageHandlersFix() {
        /** @type {import('@duckduckgo/privacy-configuration/schema/features/webcompat').WebCompatSettings['messageHandlers']} */
        const settings = this.getFeatureSetting('messageHandlers');

        // Do nothing if `messageHandlers` is absent
        if (!globalThis.webkit?.messageHandlers) return;
        // This should never occur, but keeps typescript happy
        if (!settings) return;

        // Handler strategies: 'reflect' (pass through), 'undefined' (hide), 'polyfill' (stub)
        const proxy = new Proxy(globalThis.webkit.messageHandlers, {
            get(target, messageName, receiver) {
                const handlerName = String(messageName);

                // 'reflect': pass through to real handler (e.g., DDG webkit messaging)
                if (settings.handlerStrategies.reflect.includes(handlerName)) {
                    return Reflect.get(target, messageName, receiver);
                }

                // 'undefined': hide handler existence
                if (settings.handlerStrategies.undefined.includes(handlerName)) {
                    return undefined;
                }

                // 'polyfill': return stub (use '*' for catch-all)
                if (settings.handlerStrategies.polyfill.includes('*') || settings.handlerStrategies.polyfill.includes(handlerName)) {
                    return {
                        postMessage() {
                            return Promise.resolve({});
                        },
                    };
                }
                // if we get here, we couldn't handle the message handler name, so we opt for doing nothing.
                // It's unlikely we'll ever reach here, since `["*"]' should be present
            },
        });

        globalThis.webkit = {
            ...globalThis.webkit,
            messageHandlers: proxy,
        };
    }

    viewportWidthFix() {
        // Note: This guard is intentional for legacy mode. onUserPreferencesMerged() calls
        // this without the guard for cases where re-application is needed.
        if (this._viewportWidthFixApplied) {
            return;
        }
        this._viewportWidthFixApplied = true;
        // Re-entrancy pattern: check readyState to avoid missing DOM elements
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.viewportWidthFixInner());
        } else {
            this.viewportWidthFixInner();
        }
    }

    /**
     * create or update a viewport tag with the given content
     * @param {HTMLMetaElement|null} viewportTag
     * @param {string} forcedValue
     */
    forceViewportTag(viewportTag, forcedValue) {
        const viewportTagExists = Boolean(viewportTag);
        if (!viewportTag) {
            viewportTag = document.createElement('meta');
            viewportTag.setAttribute('name', 'viewport');
        }
        viewportTag.setAttribute('content', forcedValue);
        if (!viewportTagExists) {
            document.head.appendChild(viewportTag);
        }
    }

    viewportWidthFixInner() {
        /** @type {NodeListOf<HTMLMetaElement>} **/
        const viewportTags = document.querySelectorAll('meta[name=viewport i]');
        // Chrome respects only the last viewport tag - modify existing rather than adding new
        const viewportTag = viewportTags.length === 0 ? null : viewportTags[viewportTags.length - 1];
        const viewportContent = viewportTag?.getAttribute('content') || '';
        /** @type {readonly string[]} **/
        const viewportContentParts = viewportContent ? viewportContent.split(/,|;/) : [];
        /** @type {readonly string[][]} **/
        const parsedViewportContent = viewportContentParts.map((part) => {
            const [key, value] = part.split('=').map((p) => p.trim().toLowerCase());
            return [key, value];
        });

        // first, check if there are any forced values
        const { forcedDesktopValue, forcedMobileValue } = this.getFeatureSetting('viewportWidth');
        if (typeof forcedDesktopValue === 'string' && this.desktopModeEnabled) {
            this.forceViewportTag(viewportTag, forcedDesktopValue);
            return;
        } else if (typeof forcedMobileValue === 'string' && !this.desktopModeEnabled) {
            this.forceViewportTag(viewportTag, forcedMobileValue);
            return;
        }

        // otherwise, check for special cases
        const forcedValues = {};

        if (this.forcedZoomEnabled) {
            forcedValues['initial-scale'] = 1;
            forcedValues['user-scalable'] = 'yes';
            forcedValues['maximum-scale'] = 10;
        }

        if (this.getFeatureSettingEnabled('plainTextViewPort') && document.contentType === 'text/plain') {
            // text should span the full screen width
            forcedValues.width = 'device-width';
            // keep default scale to prevent text from appearing too small
            forcedValues['initial-scale'] = 1;
        } else if (!viewportTag || this.desktopModeEnabled) {
            // force wide viewport width
            forcedValues.width = screen.width >= 1280 ? 1280 : 980;
            forcedValues['initial-scale'] = (screen.width / forcedValues.width).toFixed(3);
            // Race condition: depending on the loading state of the page, initial scale may or may not be respected, so the page may look zoomed-in after applying this hack.
            // Usually this is just an annoyance, but it may be a bigger issue if user-scalable=no is set, so we remove it too.
            forcedValues['user-scalable'] = 'yes';
            const minimumScalePart = parsedViewportContent.find(([key]) => key === 'minimum-scale');
            if (minimumScalePart) {
                // override minimum-scale to make sure you can zoom out to see the whole page. See https://app.asana.com/1/137249556945/project/1206777341262243/task/1207691440660873
                forcedValues['minimum-scale'] = 0;
            }
        } else {
            // mobile mode with a viewport tag
            // fix an edge case where WebView forces the wide viewport
            const widthPart = parsedViewportContent.find(([key]) => key === 'width');
            const initialScalePart = parsedViewportContent.find(([key]) => key === 'initial-scale');
            if (!widthPart && initialScalePart) {
                // Chromium accepts float values for initial-scale
                const parsedInitialScale = parseFloat(initialScalePart[1]);
                if (parsedInitialScale !== 1) {
                    forcedValues.width = 'device-width';
                }
            }
        }

        const newContent = [];
        Object.keys(forcedValues).forEach((key) => {
            newContent.push(`${key}=${forcedValues[key]}`);
        });

        if (newContent.length > 0) {
            // need to override at least one viewport component
            parsedViewportContent.forEach(([key], idx) => {
                if (!(key in forcedValues)) {
                    newContent.push(viewportContentParts[idx].trim()); // reuse the original values, not the parsed ones
                }
            });
            this.forceViewportTag(viewportTag, newContent.join(', '));
        }
    }

    /**
     * Defines a no-op `getCapabilities` shim on the given target (either an InputDeviceInfo
     * instance or a synthetic intermediate prototype). The shim is `wrapToString`-masked so
     * `Function.prototype.toString` looks native, and the descriptor matches native methods.
     * No-ops when `getCapabilities` is not exposed on InputDeviceInfo.prototype in this browser.
     * @param {object} target
     */
    defineSyntheticGetCapabilities(target) {
        if (typeof (/** @type {any} */ (target).getCapabilities) !== 'function') return;
        const getCapabilities = function getCapabilities() {
            return {};
        };
        this.defineProperty(target, 'getCapabilities', {
            value: wrapToString(getCapabilities, getCapabilities, 'function getCapabilities() { [native code] }'),
            writable: true,
            configurable: true,
            enumerable: true,
        });
    }

    /**
     * Creates a valid MediaDeviceInfo or InputDeviceInfo object that passes instanceof checks
     * @param {'videoinput' | 'audioinput' | 'audiooutput'} kind - The device kind
     * @param {'syntheticPrototype' | 'instanceOwn'} [shimMode] - Where the synthetic shim
     *   for brand-checked InputDeviceInfo methods lives:
     *   - 'syntheticPrototype' (default): intermediate prototype between the instance and
     *     `InputDeviceInfo.prototype`. Hides shims from `hasOwnProperty` on the instance, at
     *     the cost of a one-level prototype-chain depth difference.
     *   - 'instanceOwn': preserve `InputDeviceInfo.prototype` as the direct prototype; place
     *     own masked shims on the instance.
     * @returns {MediaDeviceInfo | InputDeviceInfo}
     */
    createMediaDeviceInfo(kind, shimMode = 'syntheticPrototype') {
        const isInputDevice = kind === 'videoinput' || kind === 'audioinput';

        let deviceInfo;
        if (isInputDevice && typeof InputDeviceInfo !== 'undefined' && InputDeviceInfo.prototype) {
            if (shimMode === 'instanceOwn') {
                // Preserve InputDeviceInfo.prototype as the direct prototype so sites doing
                // `Object.getPrototypeOf(d) === InputDeviceInfo.prototype` checks keep working,
                // and place an own masked getCapabilities on the instance.
                deviceInfo = Object.create(InputDeviceInfo.prototype);
                this.defineSyntheticGetCapabilities(deviceInfo);
            } else {
                // Intermediate synthetic prototype so deleting properties on the instance
                // can never expose the native brand-checked getCapabilities method again,
                // at the cost of a one-level prototype-chain depth difference.
                const syntheticInputDeviceInfoPrototype = Object.create(InputDeviceInfo.prototype);
                this.defineSyntheticGetCapabilities(syntheticInputDeviceInfoPrototype);
                deviceInfo = Object.create(syntheticInputDeviceInfoPrototype);
            }
        } else {
            // Output devices, and input devices when InputDeviceInfo is unavailable, inherit from MediaDeviceInfo.prototype.
            deviceInfo = Object.create(MediaDeviceInfo.prototype);
        }

        Object.defineProperties(deviceInfo, {
            deviceId: {
                value: 'default',
                writable: false,
                configurable: false,
                enumerable: true,
            },
            kind: {
                value: kind,
                writable: false,
                configurable: false,
                enumerable: true,
            },
            label: {
                value: '',
                writable: false,
                configurable: false,
                enumerable: true,
            },
            groupId: {
                value: 'default-group',
                writable: false,
                configurable: false,
                enumerable: true,
            },
            toJSON: {
                value: function () {
                    return {
                        deviceId: this.deviceId,
                        kind: this.kind,
                        label: this.label,
                        groupId: this.groupId,
                    };
                },
                writable: false,
                configurable: false,
                enumerable: true,
            },
        });

        return deviceInfo;
    }

    /**
     * Fallback device list when the deviceEnumeration messaging request fails.
     * Mimics pre-permission enumerateDevices (unlabeled devices) without calling native.
     * Includes audiooutput so sites can still detect speaker/output capability.
     * @param {'syntheticPrototype' | 'instanceOwn'} shimMode
     * @returns {MediaDeviceInfo[]}
     */
    createEnumerateDevicesFallback(shimMode) {
        return [
            this.createMediaDeviceInfo('videoinput', shimMode),
            this.createMediaDeviceInfo('audioinput', shimMode),
            this.createMediaDeviceInfo('audiooutput', shimMode),
        ];
    }

    /**
     * Helper to wrap a promise with timeout
     * @param {Promise} promise - Promise to wrap
     * @param {number} timeoutMs - Timeout in milliseconds
     * @returns {Promise} Promise that rejects on timeout
     */
    withTimeout(promise, timeoutMs) {
        const timeout = new Promise((_resolve, reject) => setTimeout(() => reject(new Error('Request timeout')), timeoutMs));
        return Promise.race([promise, timeout]);
    }

    /**
     * Fixes device enumeration to handle permission prompts gracefully
     */
    deviceEnumerationFix() {
        if (!window.MediaDevices) {
            return;
        }

        const enumerateDevicesProxy = new DDGProxy(this, MediaDevices.prototype, 'enumerateDevices', {
            /**
             * @param {MediaDevices['enumerateDevices']} target
             * @param {MediaDevices} thisArg
             * @param {Parameters<MediaDevices['enumerateDevices']>} args
             * @returns {Promise<MediaDeviceInfo[]>}
             */
            apply: async (target, thisArg, args) => {
                const settings = this.getFeatureSetting('enumerateDevices') || {};
                const timeoutEnabled = settings.timeoutEnabled !== false;
                const timeoutMs = settings.timeoutMs ?? 2000;
                /** @type {'syntheticPrototype' | 'instanceOwn'} */
                const shimMode = settings.shimMode === 'instanceOwn' ? 'instanceOwn' : 'syntheticPrototype';

                try {
                    const messagingPromise = this.messaging.request(MSG_DEVICE_ENUMERATION, {});
                    const response = timeoutEnabled ? await this.withTimeout(messagingPromise, timeoutMs) : await messagingPromise;

                    // Check if native indicates that prompts would be required
                    if (response.willPrompt) {
                        // If prompts would be required, return a manipulated response
                        // that includes the device types that are available
                        /** @type {MediaDeviceInfo[]} */
                        const devices = [];

                        if (response.videoInput) {
                            devices.push(this.createMediaDeviceInfo('videoinput', shimMode));
                        }

                        if (response.audioInput) {
                            devices.push(this.createMediaDeviceInfo('audioinput', shimMode));
                        }

                        if (response.audioOutput) {
                            devices.push(this.createMediaDeviceInfo('audiooutput', shimMode));
                        }

                        return Promise.resolve(devices);
                    } else {
                        // If no prompts would be required, proceed with the regular device enumeration
                        return DDGReflect.apply(target, thisArg, args);
                    }
                } catch (_err) {
                    // Messaging failed or timed out — return a shimmed response instead of calling native
                    // enumerateDevices (we do not know willPrompt and native may trigger permission UI).
                    return Promise.resolve(this.createEnumerateDevicesFallback(shimMode));
                }
            },
        });

        enumerateDevicesProxy.overload();
    }

    /**
     * Fullscreen video for WebKit views that don't expose the Fullscreen API but can still play a
     * <video> fullscreen through `webkitEnterFullscreen()` (e.g. iOS WKWebView without
     * `isElementFullscreenEnabled`). Formerly the iOS `fullscreenvideo.js` user script.
     *
     * iOS only, and on by default there; `fullscreenVideo: 'disabled'` turns it off.
     *
     * `document.fullscreenEnabled` becomes true and `element.requestFullscreen()` plays the first
     * <video> in the element (piercing shadow roots) fullscreen. By default the rest of the API sites
     * use after detecting it is shimmed too: `requestFullscreen()` returns a promise,
     * `document.exitFullscreen()` and `document.fullscreenElement` exist, and `fullscreenchange`
     * fires when the native player opens and closes. Without these, sites that detect the API and
     * then call `exitFullscreen()` or `.then()` on the request throw.
     *
     * `fullscreenVideo: { state: 'enabled', fullApi: 'disabled' }` falls back to exactly what the
     * old iOS script did: no exit/element/events, and `requestFullscreen()` returns a boolean.
     *
     * Does nothing if the Fullscreen API is already exposed, or on the iPhone mobile user agent:
     * mobile YouTube doesn't exit fullscreen correctly when `requestFullscreen` is overridden
     * (https://github.com/brave/brave-ios/pull/2002), and iPhone Safari doesn't expose the API there.
     */
    fullscreenVideoFix() {
        try {
            const videoProto = /** @type {WebKitVideoElement | undefined} */ (globalThis.HTMLVideoElement?.prototype);
            if (!videoProto || typeof videoProto.webkitEnterFullscreen !== 'function') {
                return;
            }
            const doc = /** @type {any} */ (document);
            if (doc.fullscreenEnabled || doc.webkitFullscreenEnabled) {
                return;
            }
            const userAgent = navigator.userAgent;
            if (/mobile/i.test(userAgent) && !/ipad/i.test(userAgent)) {
                return;
            }
            const fullApi = (this.getFeatureSetting('fullscreenVideo')?.fullApi ?? 'enabled') === 'enabled';

            /**
             * Sites such as Reddit put the <video> inside a shadow root, which querySelector doesn't pierce.
             * @param {Element | ShadowRoot} root
             * @returns {WebKitVideoElement | null}
             */
            const findVideo = (root) => {
                if (root instanceof HTMLVideoElement) return /** @type {WebKitVideoElement} */ (root);
                const direct = root.querySelector('video');
                if (direct) return /** @type {WebKitVideoElement} */ (direct);
                for (const element of root.querySelectorAll('*')) {
                    if (element.shadowRoot) {
                        const found = findVideo(element.shadowRoot);
                        if (found) return found;
                    }
                }
                return null;
            };

            this.defineProperty(document, 'fullscreenEnabled', {
                get: () => true,
                configurable: true,
                enumerable: true,
            });

            if (!fullApi) {
                this.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
                    /** @this {HTMLElement} */
                    value: function requestFullscreen() {
                        const video = findVideo(this);
                        if (!video) return false;
                        video.webkitEnterFullscreen();
                        return true;
                    },
                    writable: true,
                    configurable: true,
                    enumerable: true,
                });
                return;
            }

            /** @type {Element | null} the element the page asked to make fullscreen */
            let fullscreenElement = null;
            /** @type {WebKitVideoElement | null} the video actually shown in the native player */
            let fullscreenVideo = null;
            const watchedVideos = new WeakSet();

            /** @param {Element} element */
            const dispatchChange = (element) => {
                const event = new Event('fullscreenchange', { bubbles: true, composed: true });
                // Spec fires at the element and then the document; bubbling covers both while it's connected.
                (element.isConnected ? element : document).dispatchEvent(event);
            };

            /** @param {WebKitVideoElement} video */
            const watchVideo = (video) => {
                if (watchedVideos.has(video)) return;
                watchedVideos.add(video);
                video.addEventListener('webkitbeginfullscreen', () => {
                    if (fullscreenVideo === video && fullscreenElement) {
                        dispatchChange(fullscreenElement);
                    }
                });
                video.addEventListener('webkitendfullscreen', () => {
                    if (fullscreenVideo !== video || !fullscreenElement) return;
                    const element = fullscreenElement;
                    fullscreenElement = null;
                    fullscreenVideo = null;
                    dispatchChange(element);
                });
            };

            /** @param {HTMLElement} element */
            const enterFullscreen = (element) => {
                const video = findVideo(element);
                if (!video) {
                    return Promise.reject(new TypeError('Fullscreen request denied'));
                }
                watchVideo(video);
                const previous = { element: fullscreenElement, video: fullscreenVideo };
                // Set before entering so a synchronous webkitbeginfullscreen sees the new state.
                fullscreenElement = element;
                fullscreenVideo = video;
                try {
                    video.webkitEnterFullscreen();
                } catch (e) {
                    // e.g. InvalidStateError when not triggered by a user gesture
                    fullscreenElement = previous.element;
                    fullscreenVideo = previous.video;
                    return Promise.reject(e);
                }
                return Promise.resolve();
            };

            this.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
                /** @this {HTMLElement} */
                value: function requestFullscreen() {
                    return enterFullscreen(this);
                },
                writable: true,
                configurable: true,
                enumerable: true,
            });

            if (!('exitFullscreen' in Document.prototype)) {
                this.defineProperty(Document.prototype, 'exitFullscreen', {
                    value: function exitFullscreen() {
                        const video = fullscreenVideo;
                        if (!video) {
                            return Promise.reject(new TypeError('Not in fullscreen'));
                        }
                        try {
                            video.webkitExitFullscreen();
                        } catch (e) {
                            return Promise.reject(e);
                        }
                        return Promise.resolve();
                    },
                    writable: true,
                    configurable: true,
                    enumerable: true,
                });
            }

            if (!('fullscreenElement' in Document.prototype)) {
                this.defineProperty(Document.prototype, 'fullscreenElement', {
                    get: () => fullscreenElement,
                    configurable: true,
                    enumerable: true,
                });
            }
        } catch {
            // Ignore exceptions that could be caused by conflicting with other extensions
        }
    }
}

/** @typedef {{title?: string, url?: string, text?: string}} ShareRequestData */
/** @typedef {HTMLVideoElement & { webkitEnterFullscreen(): void, webkitExitFullscreen(): void }} WebKitVideoElement */

export default WebCompat;
