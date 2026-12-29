"use strict";
(() => {
  // ../messaging/lib/windows.js
  var WindowsMessagingTransport = class {
    /**
     * @param {WindowsMessagingConfig} config
     * @param {import('../index.js').MessagingContext} messagingContext
     * @internal
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
      this.globals = {
        window,
        JSONparse: window.JSON.parse,
        JSONstringify: window.JSON.stringify,
        Promise: window.Promise,
        Error: window.Error,
        String: window.String
      };
      for (const [methodName, fn] of Object.entries(this.config.methods)) {
        if (typeof fn !== "function") {
          throw new Error("cannot create WindowsMessagingTransport, missing the method: " + methodName);
        }
      }
    }
    /**
     * @param {import('../index.js').NotificationMessage} msg
     */
    notify(msg) {
      const data = this.globals.JSONparse(this.globals.JSONstringify(msg.params || {}));
      const notification = WindowsNotification.fromNotification(msg, data);
      this.config.methods.postMessage(notification);
    }
    /**
     * @param {import('../index.js').RequestMessage} msg
     * @param {{signal?: AbortSignal}} opts
     * @return {Promise<any>}
     */
    request(msg, opts = {}) {
      const data = this.globals.JSONparse(this.globals.JSONstringify(msg.params || {}));
      const outgoing = WindowsRequestMessage.fromRequest(msg, data);
      this.config.methods.postMessage(outgoing);
      const comparator = (eventData) => {
        return eventData.featureName === msg.featureName && eventData.context === msg.context && eventData.id === msg.id;
      };
      function isMessageResponse(data2) {
        if ("result" in data2) return true;
        if ("error" in data2) return true;
        return false;
      }
      return new this.globals.Promise((resolve, reject) => {
        try {
          this._subscribe(comparator, opts, (value, unsubscribe) => {
            unsubscribe();
            if (!isMessageResponse(value)) {
              console.warn("unknown response type", value);
              return reject(new this.globals.Error("unknown response"));
            }
            if (value.result) {
              return resolve(value.result);
            }
            const message = this.globals.String(value.error?.message || "unknown error");
            reject(new this.globals.Error(message));
          });
        } catch (e3) {
          reject(e3);
        }
      });
    }
    /**
     * @param {import('../index.js').Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      const comparator = (eventData) => {
        return eventData.featureName === msg.featureName && eventData.context === msg.context && eventData.subscriptionName === msg.subscriptionName;
      };
      const cb = (eventData) => {
        return callback(eventData.params);
      };
      return this._subscribe(comparator, {}, cb);
    }
    /**
     * @typedef {import('../index.js').MessageResponse | import('../index.js').SubscriptionEvent} Incoming
     */
    /**
     * @param {(eventData: any) => boolean} comparator
     * @param {{signal?: AbortSignal}} options
     * @param {(value: Incoming, unsubscribe: (()=>void)) => void} callback
     * @internal
     */
    _subscribe(comparator, options, callback) {
      if (options?.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      let teardown;
      const idHandler = (event) => {
        if (this.messagingContext.env === "production") {
          if (event.origin !== null && event.origin !== void 0) {
            console.warn("ignoring because evt.origin is not `null` or `undefined`");
            return;
          }
        }
        if (!event.data) {
          console.warn("data absent from message");
          return;
        }
        if (comparator(event.data)) {
          if (!teardown) throw new Error("unreachable");
          callback(event.data, teardown);
        }
      };
      const abortHandler = () => {
        teardown?.();
        throw new DOMException("Aborted", "AbortError");
      };
      this.config.methods.addEventListener("message", idHandler);
      options?.signal?.addEventListener("abort", abortHandler);
      teardown = () => {
        this.config.methods.removeEventListener("message", idHandler);
        options?.signal?.removeEventListener("abort", abortHandler);
      };
      return () => {
        teardown?.();
      };
    }
  };
  var WindowsMessagingConfig = class {
    /**
     * @param {object} params
     * @param {WindowsInteropMethods} params.methods
     * @internal
     */
    constructor(params) {
      this.methods = params.methods;
      this.platform = "windows";
    }
  };
  var WindowsNotification = class {
    /**
     * @param {object} params
     * @param {string} params.Feature
     * @param {string} params.SubFeatureName
     * @param {string} params.Name
     * @param {Record<string, any>} [params.Data]
     * @internal
     */
    constructor(params) {
      this.Feature = params.Feature;
      this.SubFeatureName = params.SubFeatureName;
      this.Name = params.Name;
      this.Data = params.Data;
    }
    /**
     * Helper to convert a {@link NotificationMessage} to a format that Windows can support
     * @param {NotificationMessage} notification
     * @returns {WindowsNotification}
     */
    static fromNotification(notification, data) {
      const output = {
        Data: data,
        Feature: notification.context,
        SubFeatureName: notification.featureName,
        Name: notification.method
      };
      return output;
    }
  };
  var WindowsRequestMessage = class {
    /**
     * @param {object} params
     * @param {string} params.Feature
     * @param {string} params.SubFeatureName
     * @param {string} params.Name
     * @param {Record<string, any>} [params.Data]
     * @param {string} [params.Id]
     * @internal
     */
    constructor(params) {
      this.Feature = params.Feature;
      this.SubFeatureName = params.SubFeatureName;
      this.Name = params.Name;
      this.Data = params.Data;
      this.Id = params.Id;
    }
    /**
     * Helper to convert a {@link RequestMessage} to a format that Windows can support
     * @param {RequestMessage} msg
     * @param {Record<string, any>} data
     * @returns {WindowsRequestMessage}
     */
    static fromRequest(msg, data) {
      const output = {
        Data: data,
        Feature: msg.context,
        SubFeatureName: msg.featureName,
        Name: msg.method,
        Id: msg.id
      };
      return output;
    }
  };

  // ../injected/src/captured-globals.js
  var Set2 = globalThis.Set;
  var Reflect2 = globalThis.Reflect;
  var customElementsGet = globalThis.customElements?.get.bind(globalThis.customElements);
  var customElementsDefine = globalThis.customElements?.define.bind(globalThis.customElements);
  var numberIsFinite = Number.isFinite;
  var numberIsNaN = Number.isNaN;
  var objectDefineProperty = Object.defineProperty;
  var URL2 = globalThis.URL;
  var Proxy = globalThis.Proxy;
  var functionToString = Function.prototype.toString;
  var TypeError = globalThis.TypeError;
  var Symbol2 = globalThis.Symbol;
  var dispatchEvent = globalThis.dispatchEvent?.bind(globalThis);
  var performanceNow = globalThis.performance?.now?.bind(globalThis.performance) ?? Date.now;
  var addEventListener = globalThis.addEventListener?.bind(globalThis);
  var removeEventListener = globalThis.removeEventListener?.bind(globalThis);
  var CustomEvent2 = globalThis.CustomEvent;
  var NodePrototype = globalThis.Node?.prototype;
  var Promise2 = globalThis.Promise;
  var String2 = globalThis.String;
  var Map2 = globalThis.Map;
  var mapGet = globalThis.Map.prototype.get;
  var mapHas = globalThis.Map.prototype.has;
  var mapSet = globalThis.Map.prototype.set;
  var mapDelete = globalThis.Map.prototype.delete;
  var promiseThen = globalThis.Promise.prototype.then;
  var promiseReject = globalThis.Promise.reject.bind(globalThis.Promise);
  var promiseResolve = globalThis.Promise.resolve.bind(globalThis.Promise);
  var numberToString = globalThis.Number.prototype.toString;
  var Event = globalThis.Event;
  var EventTarget = globalThis.EventTarget;
  var setTimeout2 = globalThis.setTimeout.bind(globalThis);
  var queueMicrotask2 = globalThis.queueMicrotask.bind(globalThis);
  var Error2 = globalThis.Error;
  var randomUUID = globalThis.crypto?.randomUUID?.bind(globalThis.crypto);
  var console2 = globalThis.console;
  var consoleLog = console2.log.bind(console2);
  var consoleWarn = console2.warn.bind(console2);
  var consoleError = console2.error.bind(console2);
  var TextEncoder = globalThis.TextEncoder;
  var TextDecoder = globalThis.TextDecoder;
  var Uint8Array = globalThis.Uint8Array;
  var Uint16Array = globalThis.Uint16Array;
  var Uint32Array = globalThis.Uint32Array;
  var JSONparse = JSON.parse;
  var atob = globalThis.atob?.bind(globalThis);
  var DOMException2 = globalThis.DOMException;
  var charCodeAt = globalThis.String.prototype.charCodeAt;
  var ReflectDeleteProperty = Reflect2.deleteProperty.bind(Reflect2);
  var ReflectApply = Reflect2.apply.bind(Reflect2);
  var ReflectGet = Reflect2.get.bind(Reflect2);
  var getRandomValues = globalThis.crypto?.getRandomValues?.bind(globalThis.crypto);
  var generateKey = globalThis.crypto?.subtle?.generateKey?.bind(globalThis.crypto?.subtle);
  var exportKey = globalThis.crypto?.subtle?.exportKey?.bind(globalThis.crypto?.subtle);
  var importKey = globalThis.crypto?.subtle?.importKey?.bind(globalThis.crypto?.subtle);
  var encrypt = globalThis.crypto?.subtle?.encrypt?.bind(globalThis.crypto?.subtle);
  var decrypt = globalThis.crypto?.subtle?.decrypt?.bind(globalThis.crypto?.subtle);

  // ../messaging/schema.js
  function defineOwnField(target, name) {
    const descriptor = (
      /** @type {PropertyDescriptor} */
      {
        __proto__: null,
        value: void 0,
        writable: true,
        enumerable: true,
        configurable: true
      }
    );
    objectDefineProperty(target, name, descriptor);
  }
  var RequestMessage = class {
    /**
     * @param {object} params
     * @param {string} params.context
     * @param {string} params.featureName
     * @param {string} params.method
     * @param {string} params.id
     * @param {Record<string, any>} [params.params]
     * @internal
     */
    constructor(params) {
      defineOwnField(this, "context");
      defineOwnField(this, "featureName");
      defineOwnField(this, "method");
      defineOwnField(this, "id");
      defineOwnField(this, "params");
      this.context = params.context;
      this.featureName = params.featureName;
      this.method = params.method;
      this.id = params.id;
      this.params = params.params;
    }
  };
  var NotificationMessage = class {
    /**
     * @param {object} params
     * @param {string} params.context
     * @param {string} params.featureName
     * @param {string} params.method
     * @param {Record<string, any>} [params.params]
     * @internal
     */
    constructor(params) {
      this.context = params.context;
      this.featureName = params.featureName;
      this.method = params.method;
      this.params = params.params;
    }
  };
  var Subscription = class {
    /**
     * @param {object} params
     * @param {string} params.context
     * @param {string} params.featureName
     * @param {string} params.subscriptionName
     * @internal
     */
    constructor(params) {
      this.context = params.context;
      this.featureName = params.featureName;
      this.subscriptionName = params.subscriptionName;
    }
  };
  function isResponseFor(request, data) {
    if ("result" in data) {
      return data.featureName === request.featureName && data.context === request.context && data.id === request.id;
    }
    if ("error" in data) {
      if ("message" in data.error) {
        return true;
      }
    }
    return false;
  }
  function isSubscriptionEventFor(sub, data) {
    if ("subscriptionName" in data) {
      return data.featureName === sub.featureName && data.context === sub.context && data.subscriptionName === sub.subscriptionName;
    }
    return false;
  }

  // ../injected/src/navigator-global.js
  function ensureNavigatorDuckDuckGo({ defineProperty = objectDefineProperty } = {}) {
    if (navigator.duckduckgo) {
      return navigator.duckduckgo;
    }
    const target = { messageHandlers: {} };
    defineProperty(Navigator.prototype, "duckduckgo", {
      value: target,
      enumerable: true,
      configurable: false,
      writable: false
    });
    return target;
  }

  // ../messaging/lib/webkit.js
  var WebkitMessagingTransport = class {
    /**
     * Null-prototype cache so a hostile page that pollutes `Object.prototype`
     * cannot supply a callable from there if `capture` ever misses a handler.
     *
     * Uses the `{ __proto__: null }` literal rather than `Object.create(null)`
     * because the latter is a method dispatch through `globalThis.Object`, which
     * page JS could replace before this class field runs if transport
     * construction is deferred (`Messaging` is lazy on `ContentFeature.messaging`).
     * The `__proto__: null` literal is a syntactic construct, not method
     * dispatch, so it always yields a true null-prototype object.
     * @type {Record<string, { handler: any, postMessage: Function }>}
     */
    capturedWebkitHandlers = (
      /** @type {any} */
      { __proto__: null }
    );
    /**
     * @param {WebkitMessagingConfig} config
     * @param {import('../index.js').MessagingContext} messagingContext
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
      this.captureWebkitHandlers(this.config.webkitMessageHandlerNames);
    }
    /**
     * Sends message to the webkit layer (fire and forget)
     * @param {String} handler
     * @param {*} data
     * @returns {*}
     * @throws {MissingHandler}
     * @internal
     */
    wkSend(handler, data = {}) {
      const captured = this.capturedWebkitHandlers[handler];
      if (!captured || typeof captured.postMessage !== "function") {
        throw new MissingHandler(`Missing webkit handler: '${handler}'`, handler);
      }
      return ReflectApply(captured.postMessage, captured.handler, [data]);
    }
    /**
     * Sends message to the webkit layer and waits for the specified response
     * @param {String} handler
     * @param {import('../index.js').RequestMessage} data
     * @returns {Promise<*>}
     * @internal
     */
    wkSendAndWait(handler, data) {
      try {
        return ReflectApply(promiseThen, this.wkSend(handler, data), [(response) => JSONparse(response || "{}")]);
      } catch (error) {
        return promiseReject(error);
      }
    }
    /**
     * @param {import('../index.js').NotificationMessage} msg
     * @returns {Promise<void>}
     */
    async notify(msg) {
      await this.wkSend(msg.context, msg);
    }
    /**
     * @param {import('../index.js').RequestMessage} msg
     */
    request(msg) {
      return ReflectApply(promiseThen, this.wkSendAndWait(msg.context, msg), [
        (data) => {
          if (isResponseFor(msg, data)) {
            if (data.result) {
              return data.result || {};
            }
            if (data.error) {
              throw new Error2(data.error.message);
            }
          }
          throw new Error2("an unknown error occurred");
        }
      ]);
    }
    /**
     * Capture the `postMessage` method on each webkit messageHandler so the
     * transport can call them later without re-reading `window.webkit.messageHandlers`.
     * Makes the transport resilient to later removal or replacement of
     * `window.webkit.messageHandlers` (e.g. by privacy hardening that nullifies
     * the namespace for site JS to reduce fingerprinting surface).
     *
     * Stores the handler object and its `postMessage` function as a pair so
     * `wkSend` can dispatch via the captured `ReflectApply` rather than calling
     * `.bind()` here. `.bind` is a method on the page-mutable
     * `Function.prototype` — if transport construction is deferred (`Messaging`
     * is lazy on `ContentFeature.messaging`) page JS could replace
     * `Function.prototype.bind` first and have the cache store an attacker-
     * controlled function. Storing the unbound pair sidesteps that.
     *
     * @param {string[]} handlerNames
     */
    captureWebkitHandlers(handlerNames) {
      const handlers = window.webkit.messageHandlers;
      if (!handlers) throw new MissingHandler("window.webkit.messageHandlers was absent", "all");
      for (const webkitMessageHandlerName of handlerNames) {
        const handler = handlers[webkitMessageHandlerName];
        if (typeof handler?.postMessage === "function") {
          this.capturedWebkitHandlers[webkitMessageHandlerName] = {
            handler,
            postMessage: handler.postMessage
          };
        }
      }
    }
    /**
     * @param {import('../index.js').Subscription} msg
     * @param {(value: unknown) => void} callback
     */
    subscribe(msg, callback) {
      const target = ensureNavigatorDuckDuckGo().messageHandlers;
      if (msg.subscriptionName in target) {
        throw new Error2(`A subscription with the name ${msg.subscriptionName} already exists`);
      }
      objectDefineProperty(target, msg.subscriptionName, {
        enumerable: false,
        configurable: true,
        writable: false,
        value: (data) => {
          if (data && isSubscriptionEventFor(msg, data)) {
            return callback(data.params);
          }
          console.warn("Received a message that did not match the subscription", data);
          return void 0;
        }
      });
      return () => {
        ReflectDeleteProperty(target, msg.subscriptionName);
      };
    }
  };
  var WebkitMessagingConfig = class {
    /**
     * @param {object} params
     * @param {string[]} params.webkitMessageHandlerNames
     * @internal
     */
    constructor(params) {
      this.webkitMessageHandlerNames = params.webkitMessageHandlerNames;
    }
  };

  // ../messaging/lib/android.js
  var AndroidMessagingTransport = class {
    /**
     * @param {AndroidMessagingConfig} config
     * @param {MessagingContext} messagingContext
     * @internal
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
    }
    /**
     * @param {NotificationMessage} msg
     */
    notify(msg) {
      try {
        this.config.sendMessageThrows?.(JSON.stringify(msg));
      } catch (e3) {
        console.error(".notify failed", e3);
      }
    }
    /**
     * @param {RequestMessage} msg
     * @return {Promise<any>}
     */
    request(msg) {
      return new Promise((resolve, reject) => {
        const unsub = this.config.subscribe(msg.id, handler);
        try {
          this.config.sendMessageThrows?.(JSON.stringify(msg));
        } catch (e3) {
          unsub();
          reject(new Error("request failed to send: " + e3.message || "unknown error"));
        }
        function handler(data) {
          if (isResponseFor(msg, data)) {
            if (data.result) {
              resolve(data.result || {});
              return unsub();
            }
            if (data.error) {
              reject(new Error(data.error.message));
              return unsub();
            }
            unsub();
            throw new Error("unreachable: must have `result` or `error` key by this point");
          }
        }
      });
    }
    /**
     * @param {Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      const unsub = this.config.subscribe(msg.subscriptionName, (data) => {
        if (isSubscriptionEventFor(msg, data)) {
          callback(data.params || {});
        }
      });
      return () => {
        unsub();
      };
    }
  };
  var AndroidMessagingConfig = class {
    /** @type {(json: string, secret: string) => void} */
    _capturedHandler;
    /**
     * @param {object} params
     * @param {Record<string, any>} params.target
     * @param {boolean} params.debug
     * @param {string} params.messageSecret - a secret to ensure that messages are only
     * processed by the correct handler
     * @param {string} params.javascriptInterface - the name of the javascript interface
     * registered on the native side
     * @param {string} params.messageCallback - the name of the callback that the native
     * side will use to send messages back to the javascript side
     */
    constructor(params) {
      this.target = params.target;
      this.debug = params.debug;
      this.javascriptInterface = params.javascriptInterface;
      this.messageSecret = params.messageSecret;
      this.messageCallback = params.messageCallback;
      this.listeners = new globalThis.Map();
      this._captureGlobalHandler();
      this._assignHandlerMethod();
    }
    /**
     * The transport can call this to transmit a JSON payload along with a secret
     * to the native Android handler.
     *
     * Note: This can throw - it's up to the transport to handle the error.
     *
     * @type {(json: string) => void}
     * @throws
     * @internal
     */
    sendMessageThrows(json) {
      this._capturedHandler(json, this.messageSecret);
    }
    /**
     * A subscription on Android is just a named listener. All messages from
     * android -> are delivered through a single function, and this mapping is used
     * to route the messages to the correct listener.
     *
     * Note: Use this to implement request->response by unsubscribing after the first
     * response.
     *
     * @param {string} id
     * @param {(msg: MessageResponse | SubscriptionEvent) => void} callback
     * @returns {() => void}
     * @internal
     */
    subscribe(id, callback) {
      this.listeners.set(id, callback);
      return () => {
        this.listeners.delete(id);
      };
    }
    /**
     * Accept incoming messages and try to deliver it to a registered listener.
     *
     * This code is defensive to prevent any single handler from affecting another if
     * it throws (producer interference).
     *
     * @param {MessageResponse | SubscriptionEvent} payload
     * @internal
     */
    _dispatch(payload) {
      if (!payload) return this._log("no response");
      if ("id" in payload) {
        if (this.listeners.has(payload.id)) {
          this._tryCatch(() => this.listeners.get(payload.id)?.(payload));
        } else {
          this._log("no listeners for ", payload);
        }
      }
      if ("subscriptionName" in payload) {
        if (this.listeners.has(payload.subscriptionName)) {
          this._tryCatch(() => this.listeners.get(payload.subscriptionName)?.(payload));
        } else {
          this._log("no subscription listeners for ", payload);
        }
      }
    }
    /**
     *
     * @param {(...args: any[]) => any} fn
     * @param {string} [context]
     */
    _tryCatch(fn, context = "none") {
      try {
        return fn();
      } catch (e3) {
        if (this.debug) {
          console.error("AndroidMessagingConfig error:", context);
          console.error(e3);
        }
      }
    }
    /**
     * @param {...any} args
     */
    _log(...args) {
      if (this.debug) {
        console.log("AndroidMessagingConfig", ...args);
      }
    }
    /**
     * Capture the global handler and remove it from the global object.
     */
    _captureGlobalHandler() {
      const { target, javascriptInterface } = this;
      if (Object.prototype.hasOwnProperty.call(target, javascriptInterface)) {
        this._capturedHandler = target[javascriptInterface].process.bind(target[javascriptInterface]);
        delete target[javascriptInterface];
      } else {
        this._capturedHandler = () => {
          this._log("Android messaging interface not available", javascriptInterface);
        };
      }
    }
    /**
     * Assign the incoming handler method to the global object.
     * This is the method that Android will call to deliver messages.
     */
    _assignHandlerMethod() {
      const responseHandler = (providedSecret, response) => {
        if (providedSecret === this.messageSecret) {
          this._dispatch(response);
        }
      };
      Object.defineProperty(this.target, this.messageCallback, {
        value: responseHandler
      });
    }
  };

  // ../messaging/lib/extension.js
  var ExtensionMessagingTransport = class {
    /**
     * @param {ExtensionMessagingConfig} config
     * @param {import('../index.js').MessagingContext} messagingContext
     * @internal
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
    }
    /**
     * @param {import('../index.js').NotificationMessage} msg
     */
    notify(msg) {
      this.config.postMessage(msg);
    }
    /**
     * @param {import('../index.js').RequestMessage} msg
     * @param {{signal?: AbortSignal}} opts
     * @return {Promise<any>}
     */
    request(msg, { signal } = {}) {
      return new Promise((resolve, reject) => {
        if (signal?.aborted) return reject(new DOMException("Aborted", "AbortError"));
        const off = this.config.onMessage((data) => {
          if (data.id !== msg.id || data.context !== msg.context || data.featureName !== msg.featureName) return;
          cleanup();
          if (data.error) return reject(new Error(String(data.error.message || "unknown error")));
          resolve(data.result);
        });
        const onAbort = () => {
          cleanup();
          reject(new DOMException("Aborted", "AbortError"));
        };
        const onDisconnect = () => {
          cleanup();
          reject(new Error(`${msg.method}: disconnected before a response was received`));
        };
        const port = this.config.postMessage(msg);
        const cleanup = () => {
          off();
          signal?.removeEventListener("abort", onAbort);
          port.onDisconnect.removeListener(onDisconnect);
        };
        port.onDisconnect.addListener(onDisconnect);
        signal?.addEventListener("abort", onAbort);
      });
    }
    /**
     * @param {import('../index.js').Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      return this.config.onMessage((data) => {
        if (data.subscriptionName !== msg.subscriptionName || data.context !== msg.context || data.featureName !== msg.featureName)
          return;
        callback(data.params);
      });
    }
  };
  var ExtensionMessagingConfig = class {
    /** @type {chrome.runtime.Port?} */
    port = null;
    /** @type {Set<(data: any) => void>} */
    handlers = /* @__PURE__ */ new Set();
    /** Whether the runtime.onMessage listener is registered. */
    listening = false;
    /**
     * @param {object} params
     * @param {string} params.portName
     * @internal
     */
    constructor(params) {
      this.platform = "chrome-mv3";
      this.portName = params.portName;
    }
    connect() {
      const port = chrome.runtime.connect({ name: this.portName });
      this.port = port;
      port.onMessage.addListener((msg) => {
        for (const handler of this.handlers) {
          handler(msg);
        }
      });
      port.onDisconnect.addListener(() => {
        if (this.port === port) this.port = null;
      });
      return port;
    }
    /**
     * Post a message, connecting first if there is no open port.
     * @param {any} msg
     * @returns {chrome.runtime.Port} the port the message was posted on
     */
    postMessage(msg) {
      if (this.port) {
        try {
          this.port.postMessage(msg);
          return this.port;
        } catch {
          this.port = null;
        }
      }
      const port = this.connect();
      port.postMessage(msg);
      return port;
    }
    /**
     * @param {(data: any) => void} handler
     * @returns {() => void}
     */
    onMessage(handler) {
      if (!this.listening) {
        this.listening = true;
        chrome.runtime.onMessage.addListener((msg) => {
          if (msg?.subscriptionName) {
            for (const fn of this.handlers) {
              fn(msg);
            }
          }
        });
      }
      this.handlers.add(handler);
      return () => this.handlers.delete(handler);
    }
  };

  // ../injected/src/features.js
  var baseFeatures = (
    /** @type {FeatureName[]} */
    [
      "fingerprintingAudio",
      "fingerprintingBattery",
      "fingerprintingCanvas",
      "googleRejected",
      "gpc",
      "fingerprintingHardware",
      "referrer",
      "fingerprintingScreenSize",
      "fingerprintingTemporaryStorage",
      "navigatorInterface",
      "elementHiding",
      "exceptionHandler",
      "apiManipulation"
    ]
  );
  var otherFeatures = (
    /** @type {FeatureName[]} */
    [
      "clickToLoad",
      "contextMenu",
      "cookie",
      "messageBridge",
      "duckPlayer",
      "duckPlayerNative",
      "duckAiDataClearing",
      "duckAiChatHistory",
      "harmfulApis",
      "webCompat",
      "webEvents",
      "webInterferenceDetection",
      "detectorPerf",
      "windowsPermissionUsage",
      "uaChBrands",
      "brokerProtection",
      "performanceMetrics",
      "breakageReporting",
      "autofillImport",
      "favicon",
      "webTelemetry",
      "pageContext",
      "print",
      "pageObserver",
      "hover",
      "browserUiLock",
      "trackerProtection",
      "tabSuspension",
      "autofillPasskeys",
      "textSelection",
      "sitePermissionsGeolocation",
      "sitePermissionsGeolocationPolicy",
      "sitePermissionsMediaCapture",
      "chromeWebstorePatching",
      "selectionTools",
      "segmentSkip",
      "pageTranslation"
    ]
  );
  var platformSupport = {
    apple: [
      "webDetectionMainWorld",
      "webCompat",
      "duckPlayerNative",
      ...baseFeatures,
      "pageContext",
      "print",
      "trackerProtection",
      "textSelection",
      "sitePermissionsGeolocation",
      "sitePermissionsMediaCapture"
    ],
    "apple-isolated": [
      "webDetection",
      "contextMenu",
      "duckPlayer",
      "duckPlayerNative",
      "breakageReporting",
      "performanceMetrics",
      "clickToLoad",
      "messageBridge",
      "favicon",
      "webEvents",
      "webInterferenceDetection",
      "detectorPerf",
      "webTelemetry",
      "pageObserver",
      "hover",
      "tabSuspension",
      "chromeWebstorePatching",
      "browserUiLock",
      "segmentSkip",
      "selectionTools",
      "sitePermissionsGeolocationPolicy"
    ],
    "apple-broker-protection": ["brokerProtection"],
    "apple-ai-clear": ["duckAiDataClearing"],
    // Its own bundle: native injects it only when the user translates a page.
    "apple-page-translation": ["pageTranslation"],
    "apple-ai-history": ["duckAiChatHistory"],
    android: [
      "webDetection",
      ...baseFeatures,
      "webCompat",
      "webEvents",
      "webInterferenceDetection",
      "detectorPerf",
      "breakageReporting",
      "duckPlayer",
      "messageBridge",
      "pageContext",
      "browserUiLock",
      "segmentSkip"
    ],
    "android-broker-protection": ["brokerProtection"],
    "android-ai-clear": ["duckAiDataClearing"],
    "android-page-translation": ["pageTranslation"],
    "android-ai-history": ["duckAiChatHistory"],
    "android-autofill-import": ["autofillImport"],
    "android-adsjs": [
      "webDetection",
      "apiManipulation",
      "webCompat",
      "fingerprintingHardware",
      "fingerprintingScreenSize",
      "fingerprintingTemporaryStorage",
      "fingerprintingAudio",
      "fingerprintingBattery",
      "gpc",
      "webEvents",
      "breakageReporting"
    ],
    windows: [
      "cookie",
      "webDetection",
      ...baseFeatures,
      "webEvents",
      "webInterferenceDetection",
      "detectorPerf",
      "webTelemetry",
      "windowsPermissionUsage",
      "uaChBrands",
      "duckPlayer",
      "brokerProtection",
      "breakageReporting",
      "messageBridge",
      "webCompat",
      "pageContext",
      "duckAiDataClearing",
      "performanceMetrics",
      "duckAiChatHistory",
      "autofillPasskeys",
      "chromeWebstorePatching",
      "selectionTools",
      "segmentSkip"
    ],
    firefox: ["cookie", "webDetection", ...baseFeatures, "clickToLoad", "webEvents", "webInterferenceDetection", "breakageReporting"],
    chrome: ["cookie", "webDetection", ...baseFeatures, "clickToLoad", "webEvents", "webInterferenceDetection", "breakageReporting"],
    "chrome-mv3": ["cookie", "webDetection", ...baseFeatures, "clickToLoad", "webEvents", "webInterferenceDetection", "breakageReporting"],
    "chrome-mv3-isolated": ["messageBridge"],
    integration: ["webDetection", ...baseFeatures, ...otherFeatures]
  };

  // ../injected/src/utils.js
  var globalObj = typeof window === "undefined" ? globalThis : window;
  var Error3 = globalObj.Error;
  var originalWindowDispatchEvent = typeof window === "undefined" ? null : window.dispatchEvent.bind(window);
  function isBeingFramed() {
    if (globalThis.location && "ancestorOrigins" in globalThis.location) {
      return globalThis.location.ancestorOrigins.length > 0;
    }
    return globalThis.top !== globalThis.window;
  }
  var DDGPromise = globalObj.Promise;
  var DDGReflect = globalObj.Reflect;

  // ../messaging/lib/android-adsjs.js
  var AndroidAdsjsMessagingTransport = class {
    /**
     * @param {AndroidAdsjsMessagingConfig} config
     * @param {MessagingContext} messagingContext
     * @internal
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
    }
    /**
     * @param {NotificationMessage} msg
     */
    notify(msg) {
      try {
        this.config.sendMessageThrows?.(msg);
      } catch (e3) {
        console.error(".notify failed", e3);
      }
    }
    /**
     * @param {RequestMessage} msg
     * @return {Promise<any>}
     */
    request(msg) {
      return new Promise((resolve, reject) => {
        const unsub = this.config.subscribe(msg.id, handler);
        try {
          this.config.sendMessageThrows?.(msg);
        } catch (e3) {
          unsub();
          reject(new Error("request failed to send: " + e3.message || "unknown error"));
        }
        function handler(data) {
          if (isResponseFor(msg, data)) {
            if (data.result) {
              resolve(data.result || {});
              return unsub();
            }
            if (data.error) {
              reject(new Error(data.error.message));
              return unsub();
            }
            unsub();
            throw new Error("unreachable: must have `result` or `error` key by this point");
          }
        }
      });
    }
    /**
     * @param {Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      const unsub = this.config.subscribe(msg.subscriptionName, (data) => {
        if (isSubscriptionEventFor(msg, data)) {
          callback(data.params || {});
        }
      });
      return () => {
        unsub();
      };
    }
  };
  var AndroidAdsjsMessagingConfig = class {
    /** @type {{
     * postMessage: (message: string) => void,
     * addEventListener: (type: string, listener: (event: MessageEvent) => void) => void,
     * } | null} */
    _capturedHandler;
    /**
     * @param {object} params
     * @param {Record<string, any>} params.target
     * @param {boolean} params.debug
     * @param {string} params.objectName - the object name for addWebMessageListener
     */
    constructor(params) {
      this.target = params.target;
      this.debug = params.debug;
      this.objectName = params.objectName;
      this.listeners = new globalThis.Map();
      this._captureGlobalHandler();
      this._setupEventListener();
    }
    /**
     * The transport can call this to transmit a JSON payload along with a secret
     * to the native Android handler via postMessage.
     *
     * Note: This can throw - it's up to the transport to handle the error.
     *
     * @type {(json: object) => void}
     * @throws
     * @internal
     */
    sendMessageThrows(message) {
      if (!this.objectName) {
        throw new Error("Object name not set for WebMessageListener");
      }
      if (this._capturedHandler && this._capturedHandler.postMessage) {
        this._capturedHandler.postMessage(JSON.stringify(message));
      } else {
        throw new Error("postMessage not available");
      }
    }
    /**
     * A subscription on Android is just a named listener. All messages from
     * android -> are delivered through a single function, and this mapping is used
     * to route the messages to the correct listener.
     *
     * Note: Use this to implement request->response by unsubscribing after the first
     * response.
     *
     * @param {string} id
     * @param {(msg: MessageResponse | SubscriptionEvent) => void} callback
     * @returns {() => void}
     * @internal
     */
    subscribe(id, callback) {
      this.listeners.set(id, callback);
      return () => {
        this.listeners.delete(id);
      };
    }
    /**
     * Accept incoming messages and try to deliver it to a registered listener.
     *
     * This code is defensive to prevent any single handler from affecting another if
     * it throws (producer interference).
     *
     * @param {MessageResponse | SubscriptionEvent} payload
     * @internal
     */
    _dispatch(payload) {
      if (!payload) return this._log("no response");
      if ("id" in payload) {
        if (this.listeners.has(payload.id)) {
          this._tryCatch(() => this.listeners.get(payload.id)?.(payload));
        } else {
          this._log("no listeners for ", payload);
        }
      }
      if ("subscriptionName" in payload) {
        if (this.listeners.has(payload.subscriptionName)) {
          this._tryCatch(() => this.listeners.get(payload.subscriptionName)?.(payload));
        } else {
          this._log("no subscription listeners for ", payload);
        }
      }
    }
    /**
     *
     * @param {(...args: any[]) => any} fn
     * @param {string} [context]
     */
    _tryCatch(fn, context = "none") {
      try {
        return fn();
      } catch (e3) {
        if (this.debug) {
          console.error("AndroidAdsjsMessagingConfig error:", context);
          console.error(e3);
        }
      }
    }
    /**
     * @param {...any} args
     */
    _log(...args) {
      if (this.debug) {
        console.log("AndroidAdsjsMessagingConfig", ...args);
      }
    }
    /**
     * Capture the global handler and remove it from the global object.
     */
    _captureGlobalHandler() {
      const { target, objectName } = this;
      if (Object.prototype.hasOwnProperty.call(target, objectName)) {
        this._capturedHandler = target[objectName];
        delete target[objectName];
      } else {
        this._capturedHandler = null;
        this._log("Android adsjs messaging interface not available", objectName);
      }
    }
    /**
     * Set up event listener for incoming messages from the captured handler.
     */
    _setupEventListener() {
      if (!this._capturedHandler || !this._capturedHandler.addEventListener) {
        this._log("No event listener support available");
        return;
      }
      this._capturedHandler.addEventListener("message", (event) => {
        try {
          const data = (
            /** @type {MessageEvent} */
            event.data
          );
          if (typeof data === "string") {
            const parsedData = JSON.parse(data);
            this._dispatch(parsedData);
          }
        } catch (e3) {
          this._log("Error processing incoming message:", e3);
        }
      });
    }
    /**
     * Send an initial ping message to the platform to establish communication.
     * This is a fire-and-forget notification that signals the JavaScript side is ready.
     * Only sends in top context (not in frames) and if the messaging interface is available.
     *
     * @param {MessagingContext} messagingContext
     * @returns {boolean} true if ping was sent, false if in frame or interface not ready
     */
    sendInitialPing(messagingContext) {
      if (isBeingFramed()) {
        this._log("Skipping initial ping - running in frame context");
        return false;
      }
      try {
        const message = new RequestMessage({
          id: "initialPing",
          context: messagingContext.context,
          featureName: "messaging",
          method: "initialPing"
        });
        this.sendMessageThrows(message);
        this._log("Initial ping sent successfully");
        return true;
      } catch (e3) {
        this._log("Failed to send initial ping:", e3);
        return false;
      }
    }
  };

  // ../messaging/lib/typed-messages.js
  function createTypedMessages(_base, _messaging) {
    const asAny = (
      /** @type {any} */
      _messaging
    );
    return (
      /** @type {BaseClass} */
      asAny
    );
  }

  // ../messaging/index.js
  var MessagingContext = class {
    /**
     * @param {object} params
     * @param {string} params.context
     * @param {string} params.featureName
     * @param {"production" | "development"} params.env
     * @internal
     */
    constructor(params) {
      this.context = params.context;
      this.featureName = params.featureName;
      this.env = params.env;
    }
  };
  var Messaging = class {
    /**
     * @param {MessagingContext} messagingContext
     * @param {MessagingConfig} config
     */
    constructor(messagingContext, config) {
      this.messagingContext = messagingContext;
      this.transport = getTransport(config, this.messagingContext);
    }
    /**
     * Send a 'fire-and-forget' message.
     *
     * @example
     *
     * ```ts
     * const messaging = new Messaging(config)
     * messaging.notify("foo", {bar: "baz"})
     * ```
     * @param {string} name
     * @param {Record<string, any>} [data]
     */
    notify(name, data = {}) {
      try {
        const message = new NotificationMessage({
          context: this.messagingContext.context,
          featureName: this.messagingContext.featureName,
          method: name,
          params: data
        });
        const maybeAsyncResult = this.transport.notify(message);
        if (isPromiseLike(maybeAsyncResult)) {
          void handleAsyncNotificationResult(maybeAsyncResult, this.messagingContext.env, name, data);
        }
      } catch (e3) {
        logNotificationError(this.messagingContext.env, name, data, e3);
      }
    }
    /**
     * Send a request and wait for a response
     * @throws {Error}
     *
     * @example
     * ```
     * const messaging = new Messaging(config)
     * const response = await messaging.request("foo", {bar: "baz"})
     * ```
     *
     * @param {string} name
     * @param {Record<string, any>} [data]
     * @return {Promise<any>}
     */
    request(name, data = {}) {
      const id = randomUUID?.() || name + ".response";
      const message = new RequestMessage({
        context: this.messagingContext.context,
        featureName: this.messagingContext.featureName,
        method: name,
        params: data,
        id
      });
      return this.transport.request(message);
    }
    /**
     * @param {string} name
     * @param {(value: unknown) => void} callback
     * @return {() => void}
     */
    subscribe(name, callback) {
      const msg = new Subscription({
        context: this.messagingContext.context,
        featureName: this.messagingContext.featureName,
        subscriptionName: name
      });
      return this.transport.subscribe(msg, callback);
    }
  };
  var TestTransportConfig = class {
    /**
     * @param {MessagingTransport} impl
     */
    constructor(impl) {
      this.impl = impl;
    }
  };
  var TestTransport = class {
    /**
     * @param {TestTransportConfig} config
     * @param {MessagingContext} messagingContext
     */
    constructor(config, messagingContext) {
      this.config = config;
      this.messagingContext = messagingContext;
    }
    notify(msg) {
      return this.config.impl.notify(msg);
    }
    request(msg) {
      return this.config.impl.request(msg);
    }
    subscribe(msg, callback) {
      return this.config.impl.subscribe(msg, callback);
    }
  };
  function getTransport(config, messagingContext) {
    if (config instanceof WebkitMessagingConfig) {
      return new WebkitMessagingTransport(config, messagingContext);
    }
    if (config instanceof WindowsMessagingConfig) {
      return new WindowsMessagingTransport(config, messagingContext);
    }
    if (config instanceof AndroidMessagingConfig) {
      return new AndroidMessagingTransport(config, messagingContext);
    }
    if (config instanceof AndroidAdsjsMessagingConfig) {
      return new AndroidAdsjsMessagingTransport(config, messagingContext);
    }
    if (config instanceof ExtensionMessagingConfig) {
      return new ExtensionMessagingTransport(config, messagingContext);
    }
    if (config instanceof TestTransportConfig) {
      return new TestTransport(config, messagingContext);
    }
    throw new Error("unreachable");
  }
  function isPromiseLike(value) {
    return value !== null && value !== void 0 && typeof /** @type {{then?: unknown}} */
    value.then === "function";
  }
  async function handleAsyncNotificationResult(result, env, name, data) {
    try {
      await result;
    } catch (error) {
      logNotificationError(env, name, data, error);
    }
  }
  function logNotificationError(env, name, data, error) {
    if (env === "development") {
      try {
        console.error("[Messaging] Failed to send notification:", error);
        console.error("[Messaging] Message details:", { name, data });
      } catch {
      }
    }
  }
  var MissingHandler = class extends Error {
    /**
     * @param {string} message
     * @param {string} handlerName
     */
    constructor(message, handlerName) {
      super(message);
      this.handlerName = handlerName;
    }
  };

  // shared/environment.js
  var Environment = class _Environment {
    /**
     * @param {object} params
     * @param {'app' | 'components'} [params.display] - whether to show the application or component list
     * @param {'production' | 'development'} [params.env] - application environment
     * @param {URLSearchParams} [params.urlParams] - URL params passed into the page
     * @param {ImportMeta['injectName']} [params.injectName] - application platform
     * @param {boolean} [params.willThrow] - whether the application will simulate an error
     * @param {boolean} [params.debugState] - whether to show debugging UI
     * @param {keyof typeof import('./utils').translationsLocales} [params.locale] - for applications strings and numbers formatting
     * @param {number} [params.textLength] - what ratio of text should be used. Set a number higher than 1 to have longer strings for testing
     */
    constructor({
      env = "production",
      urlParams = new URLSearchParams(location.search),
      injectName = "windows",
      willThrow = urlParams.get("willThrow") === "true",
      debugState = urlParams.has("debugState"),
      display = "app",
      locale = "en",
      textLength = 1
    } = {}) {
      this.display = display;
      this.urlParams = urlParams;
      this.injectName = injectName;
      this.willThrow = willThrow;
      this.debugState = debugState;
      this.env = env;
      this.locale = locale;
      this.textLength = textLength;
    }
    /**
     * @param {string|null|undefined} injectName
     * @returns {Environment}
     */
    withInjectName(injectName) {
      if (!injectName) return this;
      if (!isInjectName(injectName)) return this;
      return new _Environment({
        ...this,
        injectName
      });
    }
    /**
     * @param {string|null|undefined} env
     * @returns {Environment}
     */
    withEnv(env) {
      if (!env) return this;
      if (env !== "production" && env !== "development") return this;
      return new _Environment({
        ...this,
        env
      });
    }
    /**
     * @param {string|null|undefined} display
     * @returns {Environment}
     */
    withDisplay(display) {
      if (!display) return this;
      if (display !== "app" && display !== "components") return this;
      return new _Environment({
        ...this,
        display
      });
    }
    /**
     * @param {string|null|undefined} locale
     * @returns {Environment}
     */
    withLocale(locale) {
      if (!locale) return this;
      if (typeof locale !== "string") return this;
      if (locale.length !== 2) return this;
      return new _Environment({
        ...this,
        locale
      });
    }
    /**
     * @param {string|number|null|undefined} length
     * @returns {Environment}
     */
    withTextLength(length) {
      if (!length) return this;
      const num = Number(length);
      if (num >= 1 && num <= 2) {
        return new _Environment({
          ...this,
          textLength: num
        });
      }
      return this;
    }
  };
  function isInjectName(input) {
    const allowed = ["windows", "apple", "integration", "android"];
    return allowed.includes(input);
  }

  // shared/create-special-page-messaging.js
  function createSpecialPageMessaging(opts) {
    const messageContext = new MessagingContext({
      context: "specialPages",
      featureName: opts.pageName,
      env: opts.env
    });
    try {
      if (opts.injectName === "chrome-mv3") {
        const extensionMessagingConfig = new ExtensionMessagingConfig({
          portName: "specialPages"
        });
        return new Messaging(messageContext, extensionMessagingConfig);
      } else if (opts.injectName === "windows") {
        const opts2 = new WindowsMessagingConfig({
          methods: {
            // @ts-expect-error - not in @types/chrome
            postMessage: globalThis.windowsInteropPostMessage,
            // @ts-expect-error - not in @types/chrome
            addEventListener: globalThis.windowsInteropAddEventListener,
            // @ts-expect-error - not in @types/chrome
            removeEventListener: globalThis.windowsInteropRemoveEventListener
          }
        });
        return new Messaging(messageContext, opts2);
      } else if (opts.injectName === "apple") {
        const opts2 = new WebkitMessagingConfig({
          webkitMessageHandlerNames: ["specialPages"]
        });
        return new Messaging(messageContext, opts2);
      } else if (opts.injectName === "android") {
        const opts2 = new AndroidMessagingConfig({
          messageSecret: "duckduckgo-android-messaging-secret",
          messageCallback: "messageCallback",
          javascriptInterface: messageContext.context,
          target: globalThis,
          debug: true
        });
        return new Messaging(messageContext, opts2);
      }
    } catch (e3) {
      console.error("could not access handlers for %s, falling back to mock interface", opts.injectName);
    }
    const fallback = opts.mockTransport?.() || new TestTransportConfig({
      /**
       * @param {import('@duckduckgo/messaging').NotificationMessage} msg
       */
      notify(msg) {
        console.log(msg);
      },
      /**
       * @param {import('@duckduckgo/messaging').RequestMessage} msg
       */
      request: (msg) => {
        console.log(msg);
        if (msg.method === "initialSetup") {
          return Promise.resolve({
            locale: "en",
            env: opts.env
          });
        }
        return Promise.resolve(null);
      },
      /**
       * @param {import('@duckduckgo/messaging').SubscriptionEvent} msg
       */
      subscribe(msg) {
        console.log(msg);
        return () => {
          console.log("teardown");
        };
      }
    });
    return new Messaging(messageContext, fallback);
  }

  // ../node_modules/preact/dist/preact.mjs
  var n;
  var t;
  var r;
  var u;
  var i;
  var f;
  var o;
  var e;
  var l;
  var c;
  var a;
  var s;
  var h = /* @__PURE__ */ Symbol.for("pv");
  var p = {};
  var y = [];
  var v = /^m(i|n|o|s|text|space)$/;
  var w = Array.isArray;
  var d = y.slice;
  var _ = Object.assign;
  function g(n2) {
    n2 && n2.parentNode && n2.remove();
  }
  function k(n2, t3, r3) {
    var u3, i3, f3, o3 = {}, e3 = arguments.length;
    for (f3 in t3) "key" == f3 ? u3 = t3[f3] : "ref" == f3 && "function" != typeof n2 ? i3 = t3[f3] : o3[f3] = t3[f3];
    return e3 > 2 && (o3.children = e3 > 3 ? d.call(arguments, 2) : r3), m(n2, o3, u3, i3, null);
  }
  function m(r3, u3, i3, f3, o3) {
    var e3 = { type: r3, props: u3, key: i3, ref: f3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: h, __v: o3 || ++t, __i: -1, __u: 0 };
    return !o3 && n.vnode && n.vnode(e3), e3;
  }
  function $(n2) {
    return n2.children;
  }
  function x(n2, t3) {
    this.props = n2, this.context = t3, this.__g = 0;
  }
  function S(n2, t3) {
    if (null == t3) return n2.__ && S(n2.__, n2.__i + 1);
    for (var r3; t3 < n2.__k.length; t3++) if ((r3 = n2.__k[t3]) && r3.__e) return r3.__e;
    return "function" != typeof n2.type || n2.props.__P ? null : S(n2);
  }
  function C(t3) {
    var r3, u3 = t3.__v, i3 = u3.__e, f3 = [], o3 = [], e3 = t3.__P;
    e3 && ((r3 = _({ constructor: h }, u3)).__v = u3.__v + 1, n.vnode && n.vnode(r3), z(e3, r3, u3, t3.__n, e3.namespaceURI, 32 & u3.__u ? [i3] : null, f3, i3 || S(u3), 32 & u3.__u, o3), r3.__v = u3.__v, r3.__.__k[r3.__i] = r3, E(f3, r3, o3), u3.__ = u3.__e = null, r3.__e != i3 && j(r3));
  }
  function j(n2) {
    if ((n2 = n2.__) && n2.__c && !n2.props.__P) return n2.__e = null, n2.__k.some(function(t3) {
      return t3 && (n2.__e = t3.__e);
    }), j(n2);
  }
  function L(t3) {
    (8 & t3.__g || (t3.__g |= 8, u.push(t3), f++)) && i == n.debounceRendering || ((i = n.debounceRendering) || queueMicrotask)(H);
  }
  function H() {
    try {
      for (var n2, t3 = 1; u.length; ) u.length > t3 && u.sort(o), n2 = u.shift(), t3 = u.length, 8 & n2.__g && C(n2);
    } finally {
      (f = u.length) && (i || queueMicrotask)(H);
    }
  }
  function I(n2, t3, r3, u3, i3, f3, o3, e3, l3, c3, a3) {
    var s3, h3, v3, w3, d3, _3, g3 = u3.__k || y, k3 = t3.length;
    for (l3 = q(r3, t3, g3, l3, k3), s3 = 0; s3 < k3; s3++) null != (v3 = r3.__k[s3]) && (h3 = ~v3.__i && g3[v3.__i] || p, v3.__i = s3, _3 = z(n2, v3, h3, i3, f3, o3, e3, l3, c3, a3), w3 = v3.__e, (h3.ref != v3.ref || 8 & h3.__u) && (h3.ref && G(h3.ref, null, v3, h3), v3.ref && a3.push(v3.ref, v3.__c || w3, v3)), d3 = d3 || w3, 4 & v3.__u ? (l3 = A(v3, l3, n2, !h3.__v), h3.__e && (h3.__e = null)) : "function" == typeof v3.type && void 0 !== _3 ? l3 = _3 : w3 && (l3 = w3.nextSibling), v3.__u &= -21);
    return r3.__e = d3, l3;
  }
  function q(n2, t3, r3, u3, i3) {
    var f3, o3, e3, l3, c3, a3, s3, p3, y3, v3 = r3.length, d3 = v3, _3 = 0, g3 = 0, k3 = n2.__k = Array(i3);
    for (f3 = 0; f3 < i3; f3++) null != (o3 = t3[f3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("object" != typeof o3 || o3.constructor === String ? o3 = k3[f3] = m(null, o3) : w(o3) ? o3 = k3[f3] = m($, { children: o3 }) : o3.constructor === h && o3.__b ? o3 = k3[f3] = m(o3.type, o3.props, o3.key, o3.ref, o3.__v) : k3[f3] = o3, l3 = f3 + _3, o3.__ = n2, o3.__b = n2.__b + 1, e3 = null, ~(c3 = o3.__i = P(o3, r3, l3, d3)) && (d3--, (e3 = r3[c3]) && (e3.__u |= 2)), e3 && e3.__v ? (o3.__u |= 16, c3 == l3 - 1 ? _3-- : c3 == l3 + 1 ? _3++ : c3 != l3 && (c3 > l3 ? _3-- : _3++, g3 = 1)) : (~c3 || (i3 > v3 ? _3-- : i3 < v3 && _3++), "function" != typeof o3.type && (o3.__u |= 4))) : k3[f3] = null;
    if (g3) {
      for (a3 = [], s3 = [], f3 = 0; f3 < i3; f3++) if ((o3 = k3[f3]) && 16 & o3.__u) {
        for (_3 = 0, p3 = a3.length; _3 < p3; ) a3[y3 = _3 + p3 >> 1] < o3.__i ? _3 = y3 + 1 : p3 = y3;
        a3[_3] = o3.__i, s3[f3] = _3 + 1;
      }
      for (_3 = a3.length; f3--; ) s3[f3] && (s3[f3] == _3 ? _3-- : k3[f3].__u |= 4);
    }
    if (d3) for (f3 = 0; f3 < v3; f3++) !(e3 = r3[f3]) || 2 & e3.__u || (e3.__e == u3 && (u3 = S(e3)), J(e3, e3));
    return u3;
  }
  function A(n2, t3, r3, u3) {
    var i3, f3, o3, e3;
    if ("function" == typeof n2.type) {
      if (n2.props.__P) return t3;
      if (i3 = n2.__k) for (f3 = 0; f3 < i3.length; f3++) i3[f3] && (i3[f3].__ = n2, t3 = A(i3[f3], t3, r3, false));
      return t3;
    }
    for (t3 && !t3.parentNode && (t3 = S(n2)) && !t3.parentNode && (t3 = null), o3 = n2.__e, e3 = t3; e3 && 8 == e3.nodeType; ) e3 = e3.nextSibling;
    for (o3 != e3 && (!u3 && r3.moveBefore && o3.parentNode ? r3.moveBefore(o3, t3) : r3.insertBefore(o3, t3 || null)), t3 = o3; (t3 = t3 && t3.nextSibling) && 8 == t3.nodeType && !t3.data.startsWith("$s"); ) ;
    return t3;
  }
  function P(n2, t3, r3, u3) {
    var i3, f3 = n2.key, o3 = n2.type, e3 = t3[r3], l3 = e3 && !(2 & e3.__u);
    if (null === e3 && null == f3 || l3 && f3 == e3.key && o3 == e3.type) return r3;
    if (u3 > (l3 ? 1 : 0)) {
      for (i3 = r3 - 1; i3 >= 0; i3--) if ((e3 = t3[i3]) && !(2 & e3.__u) && f3 == e3.key && o3 == e3.type) return i3;
      for (i3 = r3 + 1; i3 < t3.length; i3++) if ((e3 = t3[i3]) && !(2 & e3.__u) && f3 == e3.key && o3 == e3.type) return i3;
    }
    return -1;
  }
  function T(n2, t3, r3) {
    null == r3 && (r3 = ""), "-" == t3[0] ? n2.setProperty(t3, r3) : n2[t3] = r3;
  }
  function N(n2, t3, r3, u3, i3) {
    var f3, o3;
    if ("style" == t3) if ("string" == typeof r3) n2.style.cssText = r3;
    else {
      if ("string" == typeof u3 && (n2.style.cssText = u3 = ""), u3) for (t3 in u3) r3 && t3 in r3 || T(n2.style, t3);
      if (r3) for (t3 in r3) u3 && r3[t3] == u3[t3] || T(n2.style, t3, r3[t3]);
    }
    else if ("o" == t3[0] && "n" == t3[1]) "function" != typeof r3 && (r3 = null), "function" != typeof u3 && (u3 = null), (n2.__e || (n2.__e = {}))[t3] = r3, r3 && u3 || (o3 = a[t3] || (a[t3] = V(t3)), (n2.__a || (n2.__a = {}))[t3] = c, f3 = t3 != (t3 = t3.replace(l, "$1")), (t3 = t3.slice(2))[0] < "a" && (t3 = t3.toLowerCase()), r3 ? n2.addEventListener(t3, o3, f3) : n2.removeEventListener(t3, o3, f3));
    else {
      if ("http://www.w3.org/2000/svg" == i3) t3 = t3.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != t3 && "height" != t3 && "href" != t3 && "list" != t3 && "form" != t3 && "tabIndex" != t3 && "download" != t3 && "rowSpan" != t3 && "colSpan" != t3 && "role" != t3 && "popover" != t3 && t3 in n2) try {
        return void (n2[t3] = null == r3 ? "" : r3);
      } catch (n3) {
      }
      if ("function" == typeof r3) return;
      null == r3 || false === r3 && "-" != t3[4] ? n2.removeAttribute(t3) : n2.setAttribute(t3, "popover" == t3 && 1 == r3 ? "" : r3);
    }
  }
  function V(t3) {
    return function(r3) {
      var u3 = this.__e;
      if (u3) {
        if (u3 = u3[t3], null == r3[e]) r3[e] = c++;
        else if (r3[e] < this.__a[t3]) return;
        return u3(n.event ? n.event(r3) : r3);
      }
    };
  }
  function z(t3, r3, u3, i3, f3, o3, e3, l3, c3, a3) {
    var s3, p3, v3, d3, k3, b, m3, M, C3, j3, L2, H2, q2, A3, O, P2, T3, N2, V2 = r3.type;
    if (r3.constructor !== h) return null;
    128 & u3.__u && (c3 = 32 & u3.__u, s3 = u3.__c.__z) && (r3.__u |= c3, p3 = o3 = [], 8 == s3.nodeType ? l3 = B(s3, o3) : o3.push(s3), l3 = o3[0] || l3), (s3 = n.__b) && s3(r3);
    n: if ("function" == typeof V2) {
      v3 = e3.length;
      try {
        if (M = r3.props, C3 = (s3 = V2.prototype) && s3.render, j3 = (s3 = V2.contextType) && i3[s3.__c], L2 = s3 ? j3 ? j3.props.value : s3.__ : i3, (d3 = u3.__c) ? (r3.__c = d3, 2 & d3.__g && (d3.__g |= 1)) : (C3 ? r3.__c = d3 = new V2(M, L2) : (r3.__c = d3 = new x(M, L2), d3.constructor = V2, d3.render = K), j3 && j3.sub(d3), d3.state || (d3.state = {}), d3.__n = i3, d3.__g |= 8, d3.__h = [], d3.__k = []), C3 && (d3.__s || (d3.__s = d3.state), V2.getDerivedStateFromProps && (d3.__s == d3.state && (d3.__s = _({}, d3.__s)), _(d3.__s, V2.getDerivedStateFromProps(M, d3.__s)))), k3 = d3.props, b = d3.state, d3.__v = r3, u3.__c) {
          if (M !== k3 && C3 && !V2.getDerivedStateFromProps && d3.componentWillReceiveProps && d3.componentWillReceiveProps(M, L2), r3.__v == u3.__v && !(8 & d3.__g) || !(4 & d3.__g) && d3.shouldComponentUpdate && false === d3.shouldComponentUpdate(M, d3.__s, L2)) {
            r3.__v != u3.__v && (d3.props = M, d3.state = d3.__s, d3.__g &= -9), r3.__e = u3.__e, r3.__k = u3.__k, r3.__k.some(function(n2) {
              n2 && (n2.__ = r3);
            }), y.push.apply(d3.__h, d3.__k), d3.__k = [], d3.__h.length && e3.push(d3), l3 = S(u3);
            break n;
          }
          d3.componentWillUpdate && d3.componentWillUpdate(M, d3.__s, L2), C3 && d3.componentDidUpdate && d3.__h.push(function() {
            d3.componentDidUpdate(k3, b, m3);
          });
        } else C3 && !V2.getDerivedStateFromProps && d3.componentWillMount && d3.componentWillMount(), C3 && d3.componentDidMount && d3.__h.push(d3.componentDidMount);
        d3.context = L2, d3.props = M, d3.__P = t3, d3.__g &= -5, H2 = n.__r, q2 = C3 ? 25 : 0;
        do {
          d3.__g &= -9, H2 && H2(r3), s3 = d3.render(d3.props, d3.state = d3.__s, d3.context);
        } while (8 & d3.__g && ++q2 < 25);
        C3 && (y.push.apply(d3.__h, d3.__k), d3.__k = []), d3.state = d3.__s, d3.getChildContext && (i3 = _({}, i3, d3.getChildContext())), C3 && u3.__c && d3.getSnapshotBeforeUpdate && (m3 = d3.getSnapshotBeforeUpdate(k3, b)), A3 = s3 && s3.type === $ && null == s3.key ? s3.props.children : s3, M.__P && (s3 = l3, f3 = (t3 = M.__P).namespaceURI, c3 = o3 = null, u3.props && u3.props.__P != t3 && (u3.__k.some(function(n2) {
          n2 && J(n2, n2);
        }), u3.__k = null), l3 = u3.__k ? S(u3, 0) : null), l3 = I(t3, w(A3) ? A3 : [A3], r3, u3, i3, f3, o3, e3, l3, c3, a3), M.__P && (r3.__e = null, l3 = s3), r3.__u &= -161, p3 && p3.some(g), d3.__h.length && e3.push(d3), 1 & d3.__g && (d3.__g &= -4);
      } catch (t4) {
        if (e3.length = v3, r3.__v = null, c3 || o3) if (t4 && t4.then) {
          if (r3.__u |= 128 | c3, o3) {
            for (~(T3 = o3.indexOf(l3 || void 0)) || (T3 = o3.length); (N2 = o3[T3 - 1]) && 8 == N2.nodeType; ) T3--;
            for (; T3 < o3.length; T3++) if (N2 = o3[T3]) if (o3[T3] = null, O) {
              if (N2 == P2) break;
            } else {
              if (8 != N2.nodeType) break;
              N2.data.startsWith("$s") && (P2 = B(O = N2));
            }
          }
          if (!O) {
            for (; l3 && 8 == l3.nodeType && l3.nextSibling; ) l3 = l3.nextSibling;
            O = l3;
          }
          (s3 = B(O = r3.__c.__z || (r3.__c.__z = O))) ? (r3.__e = O, l3 = s3) : r3.__e = l3, l3 = l3 && l3.nextSibling;
        } else o3 && o3.some(g);
        else r3.__e = u3.__e;
        r3.__k || (r3.__k = u3.__k || []), t4 && t4.then || D(r3), n.__e(t4, r3, u3);
      }
    } else l3 = r3.__e = F(u3.__e, r3, u3, i3, f3, o3, e3, c3, a3, t3);
    return (s3 = n.diffed) && s3(r3), l3;
  }
  function B(n2, t3) {
    if (n2 && 8 == n2.nodeType && n2.data.startsWith("$s")) for (var r3 = 1; n2 = n2.nextSibling; ) {
      if (8 == n2.nodeType) {
        if (n2.data.startsWith("$s")) r3++;
        else if (n2.data.startsWith("/$s") && !--r3) return n2;
      }
      t3 && t3.push(n2);
    }
  }
  function D(n2) {
    n2 && (n2.__c && (n2.__c.__g |= 4), n2.__k && n2.__k.some(D));
  }
  function E(t3, r3, u3) {
    for (var i3 = 0; i3 < u3.length; ) G(u3[i3++], u3[i3++], u3[i3++]);
    n.__c && n.__c(r3, t3), t3.some(function(r4) {
      try {
        t3 = r4.__h, r4.__h = [], t3.some(function(n2) {
          n2.call(r4);
        });
      } catch (t4) {
        n.__e(t4, r4.__v);
      }
    });
  }
  function F(t3, r3, u3, i3, f3, o3, e3, l3, c3, a3) {
    var s3, h3, y3, _3, k3, b, m3, M, $2 = u3.props || p, x2 = r3.props, C3 = r3.type;
    if ("svg" == C3 ? f3 = "http://www.w3.org/2000/svg" : "math" == C3 ? f3 = "http://www.w3.org/1998/Math/MathML" : f3 || (f3 = "http://www.w3.org/1999/xhtml"), o3) {
      for (s3 = 0; s3 < o3.length; s3++) if ((k3 = o3[s3]) && (C3 ? k3.localName == C3 : 3 == k3.nodeType)) {
        t3 = k3, o3[s3] = null;
        break;
      }
    }
    if (!t3) {
      if (M = a3.ownerDocument || document, !C3) return M.createTextNode(x2);
      t3 = M.createElementNS(f3, C3, x2.is ? x2 : a3), l3 && (n.__m && n.__m(r3, o3), l3 = false), o3 = null;
    }
    if (C3) {
      if (a3 = "template" == C3 && t3.content || t3, o3 = "textarea" == C3 && null != x2.defaultValue ? null : o3 && d.call(a3.childNodes), !l3 && o3) for ($2 = {}, s3 = 0; s3 < t3.attributes.length; s3++) $2[(k3 = t3.attributes[s3]).name] = k3.value;
      for (s3 in $2) k3 = $2[s3], "dangerouslySetInnerHTML" == s3 ? y3 = k3 : "children" == s3 || s3 in x2 || "value" == s3 && "defaultValue" in x2 || "checked" == s3 && "defaultChecked" in x2 || N(t3, s3, null, k3, f3);
      for (s3 in x2) k3 = x2[s3], "children" == s3 ? _3 = k3 : "dangerouslySetInnerHTML" == s3 ? h3 = k3 : "value" == s3 ? b = k3 : "checked" == s3 ? m3 = k3 : l3 && "function" != typeof k3 || $2[s3] === k3 || N(t3, s3, k3, $2[s3], f3);
      h3 ? (l3 || y3 && (h3.__html == y3.__html || h3.__html == t3.innerHTML) || (t3.innerHTML = h3.__html), r3.__k = []) : (y3 && (t3.textContent = ""), ("foreignObject" == C3 || "http://www.w3.org/1998/Math/MathML" == f3 && v.test(C3)) && (f3 = "http://www.w3.org/1999/xhtml"), I(a3, w(_3) ? _3 : [_3], r3, u3, i3, f3, o3, e3, o3 ? o3[0] : u3.__k && S(u3, 0), l3, c3), o3 && o3.some(g)), l3 && "textarea" != C3 || (s3 = "value", "progress" == C3 && null == b ? t3.removeAttribute(s3) : null == b || b === t3[s3] && ("progress" != C3 || b) || N(t3, s3, b, $2[s3], f3), s3 = "checked", null != m3 && m3 != t3[s3] && N(t3, s3, m3, $2[s3], f3));
    } else $2 === x2 || l3 && t3.data == x2 || (t3.data = x2);
    return t3;
  }
  function G(t3, r3, u3, i3) {
    try {
      "function" == typeof t3 ? r3 ? r3.__x = t3(r3) || 1 : i3 && (i3 = i3.__c || i3.__e) && (r3 = i3.__x) && (i3.__x = null, "function" == typeof r3 ? r3() : t3(null)) : t3.current = r3;
    } catch (t4) {
      n.__e(t4, u3);
    }
  }
  function J(t3, r3, u3) {
    var i3, f3, o3, e3;
    if (n.unmount && n.unmount(t3), !(i3 = t3.ref) || i3.current && i3.current != t3.__e || G(i3, null, r3, t3), i3 = t3.__c) {
      if (i3.componentWillUnmount) try {
        i3.componentWillUnmount();
      } catch (t4) {
        n.__e(t4, r3);
      }
      i3.__P = i3.__n = null;
    }
    if (i3 = t3.__k) for (e3 = 0; e3 < i3.length; e3++) i3[e3] && J(i3[e3], r3, "function" != typeof t3.type || u3 && !t3.props.__P);
    !u3 && (i3 = t3.__c) && (i3 = i3.__z) && (f3 = B(i3, o3 = [])) && (i3 == t3.__e && o3.some(g), g(f3), g(i3)), u3 || g(t3.__e), t3.__e = t3.__c = t3.__ = null;
  }
  function K(n2, t3, r3) {
    return this.constructor(n2, r3);
  }
  function Q(t3, r3) {
    var u3, i3, f3, o3;
    n.__ && n.__(t3, r3), 9 == r3.nodeType && (r3 = r3.documentElement), i3 = (u3 = t3 && 32 & t3.__u) ? null : r3.__k, r3.__k = m($, { children: [t3] }), f3 = [], o3 = [], z(r3, r3.__k, i3 || p, p, r3.namespaceURI, i3 ? null : r3.firstChild ? d.call(r3.childNodes) : null, f3, i3 ? i3.__e : r3.firstChild, u3, o3), E(f3, r3.__k, o3), r3.__k.props.children = null;
  }
  function U(n2) {
    function t3(n3) {
      var r3, u3;
      return this.getChildContext || (r3 = /* @__PURE__ */ new Set(), (u3 = {})[t3.__c] = this, this.getChildContext = function() {
        return u3;
      }, this.shouldComponentUpdate = function(n4) {
        this.props.value != n4.value && r3.forEach(function(n5) {
          n5.__g |= 4, L(n5);
        });
      }, this.sub = function(n4) {
        r3.add(n4);
        var t4 = n4.componentWillUnmount;
        n4.componentWillUnmount = function() {
          r3.delete(n4), t4 && t4.call(n4);
        };
      }), n3.children;
    }
    return t3.__c = "__cC" + s++, t3.__ = n2, t3.Provider = (t3.Consumer = function(n3, t4) {
      return n3.children(t4);
    }).contextType = t3, t3;
  }
  n = { __e: function(n2, t3, r3, u3) {
    for (var i3, o3, e3; t3 = t3.__; ) if ((i3 = t3.__c) && !(1 & i3.__g)) {
      i3.__g |= 4;
      try {
        if ((e3 = (o3 = i3.constructor) && o3.getDerivedStateFromError) && i3.setState(o3.getDerivedStateFromError(n2)), i3.componentDidCatch && (i3.componentDidCatch(n2, u3 || {}), e3 = 1), e3 && 8 & i3.__g) return void (i3.__g |= 2);
      } catch (t4) {
        n2 = t4;
      }
    }
    throw f = 0, n2;
  } }, t = 0, r = function(n2) {
    return null != n2 && n2.constructor === h;
  }, x.prototype.setState = function(n2, t3) {
    var r3 = this.__s;
    r3 && r3 != this.state || (r3 = this.__s = _({}, this.state)), "function" == typeof n2 && (n2 = n2(_({}, r3), this.props)), n2 && (_(r3, n2), this.__v && (t3 && this.__k.push(t3), L(this)));
  }, x.prototype.forceUpdate = function(n2) {
    this.__v && (this.__g |= 4, n2 && this.__h.push(n2), L(this));
  }, x.prototype.render = $, u = [], f = 0, o = function(n2, t3) {
    return n2.__v.__b - t3.__v.__b;
  }, e = /* @__PURE__ */ Symbol(), l = /(PointerCapture)$|Capture$/i, c = 0, a = {}, s = 0;

  // ../node_modules/preact/hooks/dist/hooks.mjs
  var t2;
  var r2;
  var u2;
  var i2;
  var o2 = Object.is;
  var f2 = 0;
  var c2 = [];
  var e2 = [];
  var a2 = n;
  var v2 = a2.__b;
  var l2 = a2.__r;
  var m2 = a2.diffed;
  var h2 = a2.__c;
  var s2 = a2.unmount;
  var p2 = a2.__;
  function y2(n2, t3) {
    a2.__h && a2.__h(r2, n2, f2 || t3), f2 = 0;
    var u3 = r2.__H || (r2.__H = { __: [], __h: [] });
    return n2 >= u3.__.length && u3.__.push({}), u3.__[n2];
  }
  function d2(n2) {
    return f2 = 1, _2(G2, n2);
  }
  function _2(n2, u3, i3) {
    var f3 = y2(t2++, 2);
    if (f3.t = n2, !f3.__c && (f3.__ = [i3 ? i3(u3) : G2(void 0, u3), function(n3) {
      var t3 = (f3.__N || f3.__)[0], r3 = f3.t(t3, n3);
      o2(t3, r3) || (f3.__N = [r3, f3.__[1]], f3.__c.setState({}));
    }], f3.__c = r2, !r2.__f)) {
      r2.__f = true;
      var c3 = r2.shouldComponentUpdate;
      r2.shouldComponentUpdate = function(n3, t3, r3) {
        var u4 = this.__H;
        if (!u4) return true;
        var i4 = false, f4 = this.props != n3;
        if (u4.__.some(function(n4) {
          n4.__N && (i4 = true, o2(n4.__[0], n4.__N[0]) || (f4 = true));
        }), c3) {
          var e3 = c3.call(this, n3, t3, r3);
          return i4 ? e3 || f4 : e3;
        }
        return !i4 || f4;
      };
    }
    return f3.__;
  }
  function A2(n2, u3) {
    var i3 = y2(t2++, 3);
    !a2.__s && E2(i3.__H, u3) && (i3.__P = true, i3.__ = n2, i3.u = u3, r2.__H.__h.push(i3));
  }
  function T2(n2) {
    return f2 = 5, w2(function() {
      return { current: n2 };
    }, []);
  }
  function w2(n2, r3) {
    var u3 = y2(t2++, 7);
    return E2(u3.__H, r3) && (u3.__ = n2(), u3.__H = r3), u3.__;
  }
  function j2(n2) {
    var u3 = r2.context[n2.__c], i3 = y2(t2++, 9);
    return i3.c = n2, u3 ? (null == i3.__ && (i3.__ = true, u3.sub(r2)), u3.props.value) : n2.__;
  }
  function g2() {
    var n2;
    do {
      for (; n2 = e2.shift(); ) try {
        C2(n2);
      } catch (t4) {
        a2.__e(t4, { __: (n2 = n2.__P) && n2.__v });
      }
      for (; n2 = c2.shift(); ) {
        var t3 = n2.__H;
        if (n2.__P && t3) try {
          t3.__h.some(C2), t3.__h.some(D2), t3.__h = [];
        } catch (r3) {
          t3.__h = [], a2.__e(r3, n2.__v);
        }
      }
    } while (e2.length);
  }
  a2.__b = function(n2) {
    r2 = null, v2 && v2(n2);
  }, a2.__ = function(n2, t3) {
    n2 && t3.__k && t3.__k.__m && (n2.__m = t3.__k.__m), p2 && p2(n2, t3);
  }, a2.__r = function(n2) {
    l2 && l2(n2), t2 = 0;
    var i3 = (r2 = n2.__c).__H;
    i3 && (u2 == r2 ? r2.__h = [] : (i3.__h.some(C2), i3.__h.some(D2), t2 = 0), i3.__h = [], i3.__.some(function(n3) {
      n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
    })), u2 = r2;
  }, a2.diffed = function(n2) {
    m2 && m2(n2);
    var t3 = n2.__c;
    t3 && t3.__H && (t3.__H.__h.length && B2(c2.push(t3)), t3.__H.__.some(function(n3) {
      n3.u && (n3.__H = n3.u);
    })), u2 = r2 = null;
  }, a2.__c = function(n2, t3) {
    t3.some(function(n3) {
      try {
        n3.__h.some(C2), n3.__h = n3.__h.filter(function(n4) {
          return !n4.__ || D2(n4);
        });
      } catch (t4) {
        n3.__h = [function() {
          throw t4;
        }];
      }
    }), h2 && h2(n2, t3);
  }, a2.unmount = function(n2) {
    s2 && s2(n2);
    var t3, r3, u3 = n2.__c;
    u3 && u3.__H && (u3.__H.__.some(function(u4) {
      try {
        if (u4.__P && u4.__c) {
          if (void 0 === r3) {
            for (r3 = n2.__; r3 && (!r3.__c || !r3.__c.__P); ) r3 = r3.__;
            r3 = r3 && r3.__c;
          }
          u4.__P = r3, B2(e2.push(u4));
        } else C2(u4);
      } catch (n3) {
        t3 = n3;
      }
    }), u3.__H = void 0, t3 && a2.__e(t3, u3.__v));
  };
  var k2 = "function" == typeof requestAnimationFrame;
  function z2(n2) {
    var t3, r3 = function() {
      clearTimeout(u3), k2 && cancelAnimationFrame(t3), setTimeout(n2);
    }, u3 = setTimeout(r3, 35);
    k2 && (t3 = requestAnimationFrame(r3));
  }
  function B2(n2) {
    1 != n2 && i2 == a2.requestAnimationFrame || ((i2 = a2.requestAnimationFrame) || z2)(g2);
  }
  function C2(n2) {
    var t3 = r2, u3 = n2.__c;
    "function" == typeof u3 && (n2.__c = void 0, u3()), r2 = t3;
  }
  function D2(n2) {
    var t3 = r2;
    n2.__c = n2.__(), r2 = t3;
  }
  function E2(n2, t3) {
    return !n2 || n2.length != t3.length || t3.some(function(t4, r3) {
      return !o2(t4, n2[r3]);
    });
  }
  function G2(n2, t3) {
    return "function" == typeof t3 ? t3(n2) : t3;
  }

  // shared/hooks/useMediaQuery.js
  function useMediaQuery(query) {
    const [matches, setMatches] = d2(() => window.matchMedia(query).matches);
    A2(() => {
      const mql = window.matchMedia(query);
      setMatches(mql.matches);
      const handler = () => setMatches(mql.matches);
      mql.addEventListener("change", handler);
      return () => mql.removeEventListener("change", handler);
    }, [query]);
    return matches;
  }

  // shared/components/EnvironmentProvider.js
  var EnvironmentContext = U({
    isReducedMotion: false,
    isDarkMode: false,
    debugState: false,
    injectName: (
      /** @type {import('../environment').Environment['injectName']} */
      "windows"
    ),
    willThrow: false,
    /** @type {keyof typeof import('../utils').translationsLocales} */
    locale: "en",
    /** @type {import('../environment').Environment['env']} */
    env: "production"
  });
  var THEME_QUERY = "(prefers-color-scheme: dark)";
  var REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
  function EnvironmentProvider({
    children,
    debugState,
    env = "production",
    willThrow = false,
    injectName = "windows",
    locale = "en"
  }) {
    const isDarkMode = useMediaQuery(THEME_QUERY);
    const [isReducedMotion, setReducedMotion] = d2(window.matchMedia(REDUCED_MOTION_QUERY).matches);
    A2(() => {
      const mediaQueryList = window.matchMedia(REDUCED_MOTION_QUERY);
      const listener = (e3) => setter(e3.matches);
      mediaQueryList.addEventListener("change", listener);
      setter(mediaQueryList.matches);
      function setter(value) {
        document.documentElement.dataset.reducedMotion = String(value);
        setReducedMotion(value);
      }
      window.addEventListener("toggle-reduced-motion", () => {
        setter(true);
      });
      return () => mediaQueryList.removeEventListener("change", listener);
    }, []);
    return /* @__PURE__ */ k(
      EnvironmentContext.Provider,
      {
        value: {
          isReducedMotion,
          debugState,
          isDarkMode,
          injectName,
          willThrow,
          env,
          locale
        }
      },
      children
    );
  }
  function UpdateEnvironment({ search }) {
    A2(() => {
      const params = new URLSearchParams(search);
      if (params.has("reduced-motion")) {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent("toggle-reduced-motion"));
        }, 0);
      }
    }, [search]);
    return null;
  }
  function useEnv() {
    return j2(EnvironmentContext);
  }
  function WillThrow() {
    const env = useEnv();
    if (env.willThrow) {
      throw new Error("Simulated Exception");
    }
    return null;
  }

  // shared/components/ErrorBoundary.js
  var ErrorBoundary = class extends x {
    constructor(props) {
      super(props);
      this.state = { hasError: false };
    }
    static getDerivedStateFromError() {
      return { hasError: true };
    }
    componentDidCatch(error, info) {
      console.error(error);
      console.log(info);
      let message = error.message;
      if (typeof message !== "string") message = "unknown";
      const composed = this.props.context ? [this.props.context, message].join(" ") : message;
      this.props.didCatch({ error, message: composed, info });
    }
    render() {
      if (this.state.hasError) {
        return this.props.fallback;
      }
      return this.props.children;
    }
  };

  // shared/components/InlineErrorBoundary.js
  var INLINE_ERROR = "A problem occurred with this feature. DuckDuckGo was notified";
  function InlineErrorBoundary({ children, format, context, fallback, messaging: messaging2 }) {
    const didCatch = (message) => {
      const formatted = format?.(message) || message;
      messaging2.reportPageException({ message: formatted });
    };
    const fallbackElement = fallback?.(INLINE_ERROR) || /* @__PURE__ */ k("p", null, INLINE_ERROR);
    return /* @__PURE__ */ k(ErrorBoundary, { context, didCatch: ({ message }) => didCatch(message), fallback: fallbackElement }, children);
  }

  // pages/set-as-default/app/components/App.module.css
  var App_default = {
    layout: "App_layout",
    overlay: "App_overlay",
    instructionsWrapper: "App_instructionsWrapper",
    instructionsBar: "App_instructionsBar",
    instructionsText: "App_instructionsText",
    arrow: "App_arrow"
  };

  // shared/translations.js
  function apply(subject, replacements, textLength = 1) {
    if (typeof subject !== "string" || subject.length === 0) return "";
    let out = subject;
    if (replacements) {
      for (let [name, value] of Object.entries(replacements)) {
        if (typeof value !== "string") value = "";
        out = out.replaceAll(`{${name}}`, value);
      }
    }
    if (textLength !== 1 && textLength > 0 && textLength <= 2) {
      const targetLen = Math.ceil(out.length * textLength);
      const target = Math.ceil(textLength);
      const combined = out.repeat(target);
      return combined.slice(0, targetLen);
    }
    return out;
  }

  // shared/components/TranslationsProvider.js
  var TranslationContext = U({
    /** @type {LocalTranslationFn} */
    t: () => {
      throw new Error("must implement");
    }
  });
  function TranslationProvider({ children, translationObject, fallback, textLength = 1 }) {
    function t3(inputKey, replacements) {
      const subject = translationObject?.[inputKey]?.title || fallback?.[inputKey]?.title;
      return apply(subject, replacements, textLength);
    }
    return /* @__PURE__ */ k(TranslationContext.Provider, { value: { t: t3 } }, children);
  }
  function Trans({ str, values }) {
    const ref = T2(null);
    const cleanups = T2([]);
    A2(() => {
      if (!ref.current) return;
      const curr = ref.current;
      const cleanupsCurr = cleanups.current;
      Object.entries(values).forEach(([tag, attributes]) => {
        curr.querySelectorAll(tag).forEach((el) => {
          Object.entries(attributes).forEach(([key, value]) => {
            if (typeof value === "function") {
              el.addEventListener(key, value);
              cleanupsCurr.push(() => el.removeEventListener(key, value));
            } else {
              el.setAttribute(key, value);
            }
          });
        });
      });
      return () => {
        cleanupsCurr.forEach((fn) => fn());
      };
    }, [values, str]);
    return /* @__PURE__ */ k("span", { ref, dangerouslySetInnerHTML: { __html: str } });
  }

  // pages/set-as-default/public/locales/en/set-as-default.json
  var set_as_default_default = {
    smartling: {
      string_format: "icu",
      translate_paths: [
        {
          path: "*/title",
          key: "{*}/title",
          instruction: "*/note"
        }
      ]
    },
    tabTitle: {
      title: "Set As Default",
      note: "Browser tab title for the page that helps the user make DuckDuckGo their default browser in Windows settings."
    },
    setDefaultInstruction: {
      title: "Select the <strong>Set default button</strong> in Windows settings to make DuckDuckGo your default browser.",
      note: "Instruction telling the user to click the Set default button in Windows Settings to make DuckDuckGo their default browser. The <strong> tag wraps the bold text 'Set default button'."
    }
  };

  // pages/set-as-default/app/types.js
  function useTypedTranslation() {
    return {
      t: j2(TranslationContext).t
    };
  }

  // pages/set-as-default/app/components/Arrow.jsx
  function Arrow() {
    return /* @__PURE__ */ k("svg", { width: "96", height: "190", viewBox: "0 0 96 190", fill: "none", xmlns: "http://www.w3.org/2000/svg", "aria-hidden": "true" }, /* @__PURE__ */ k(
      "path",
      {
        d: "M34.564 12.7572C31.3696 11.0072 30.7991 9.90148 32.137 10.313C33.1028 10.7846 35.7794 12.0895 38.7592 13.536C41.7389 14.9825 41.2559 15.6221 44.1127 17.5387C44.8721 16.7431 46.8321 15.2821 48.5968 15.8029C50.8026 16.4538 51.7429 18.8043 51.7429 21.1549C52.1768 20.9741 52.9001 20.7571 53.551 21.0464C54.2019 21.3357 54.7634 22.9643 54.8664 25.847C54.679 27.6914 39.5096 15.2959 34.564 12.7572Z",
        fill: "white"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M43.9922 56.6992C42.3004 55.1446 38.1414 51.7442 36.2734 50.2383C36.6163 50.9432 37.7708 52.9249 39.6462 55.212C39.8749 58.6425 42.2762 61.4441 45.3637 61.0438C45.478 63.3309 48.2225 65.332 50.0521 64.9318C49.2516 62.4732 46.107 58.6425 43.9922 56.6992Z",
        fill: "white"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M57.3811 89.6994C57.3669 89.6357 57.3298 89.5786 57.2757 89.5411C57.2216 89.5036 57.1553 89.4887 57.0911 89.4998C57.0268 89.5109 56.9693 89.5471 56.9309 89.6005C56.8925 89.6539 56.8766 89.7201 56.8845 89.785C56.8845 89.785 56.8845 89.785 56.8845 89.785C56.9241 90.1118 56.9583 90.4618 56.9852 90.7934C57.2138 93.8515 57.2237 96.9232 57.2439 99.9972C57.2532 103.071 57.2123 106.145 57.0861 109.218C57.0719 109.557 57.0561 109.902 57.0394 110.24C57.0351 110.327 57.0634 110.413 57.1203 110.479C57.1771 110.545 57.2573 110.586 57.3437 110.594C57.4302 110.601 57.5161 110.573 57.583 110.517C57.6499 110.461 57.692 110.381 57.7019 110.295C57.7019 110.295 57.7019 110.295 57.7019 110.295C57.7411 109.956 57.7782 109.61 57.8125 109.27C58.1205 106.186 58.2523 103.091 58.243 99.9936C58.2224 96.8954 58.079 93.801 57.5785 90.7185C57.5213 90.384 57.4549 90.0304 57.3811 89.6994Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M9.5941 0.753737C9.5315 0.749279 9.46732 0.763601 9.41443 0.799276C9.36154 0.834906 9.32442 0.888244 9.31094 0.948904C9.29745 1.00956 9.30848 1.0736 9.34129 1.12829C9.3741 1.18301 9.42616 1.22317 9.48476 1.24565C9.48476 1.24565 9.48476 1.24565 9.48476 1.24565C9.5487 1.27048 9.61485 1.29591 9.6792 1.32086C10.2641 1.54795 10.8535 1.76305 11.4544 1.94568C12.0554 2.12908 12.6604 2.30339 13.2707 2.4648C13.3389 2.48287 13.406 2.50041 13.4746 2.51826C13.5572 2.53968 13.6459 2.53183 13.7227 2.49254C13.7994 2.45329 13.8576 2.3864 13.8848 2.3058C13.912 2.22519 13.9061 2.1367 13.8689 2.059C13.8316 1.98126 13.7657 1.92127 13.687 1.88831C13.687 1.88831 13.687 1.88831 13.687 1.88831C13.6211 1.8608 13.5566 1.83409 13.4907 1.80731C12.9015 1.56747 12.3022 1.3524 11.6921 1.16622C11.082 0.980839 10.4559 0.842324 9.80988 0.773226C9.73876 0.765842 9.66545 0.758975 9.5941 0.753737Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M16.5287 2.97792C16.4661 2.9563 16.3974 2.95943 16.3372 2.98751C16.277 3.01557 16.2304 3.06612 16.2075 3.1282C16.1847 3.19028 16.1874 3.25899 16.215 3.31937C16.2427 3.37976 16.293 3.42673 16.3546 3.45082C16.3546 3.45082 16.3546 3.45082 16.3546 3.45082C17.1255 3.75215 17.8972 4.06138 18.6704 4.37804C25.5821 7.23404 32.3709 10.4404 38.703 14.3744C40.4523 15.4711 42.165 16.6383 43.7832 17.9037C43.9917 18.0691 44.2849 18.0387 44.4581 17.8368C45.608 16.3827 47.5551 15.617 49.1511 16.5131C50.7207 17.3257 51.7395 19.3062 51.2543 21.0249C51.1438 21.3993 51.4492 21.6669 51.8099 21.5176C52.4234 21.2462 53.0862 21.1222 53.459 21.4547C53.8618 21.7899 54.0478 22.5118 54.1749 23.1905C54.3303 23.9901 54.3784 24.8259 54.6685 25.6928C54.6982 25.7752 54.7588 25.8431 54.8378 25.8814C54.9168 25.9197 55.0076 25.9251 55.0904 25.8966C55.1732 25.868 55.2413 25.8078 55.2799 25.7289C55.3186 25.6501 55.3244 25.5592 55.297 25.4761C55.297 25.4761 55.297 25.4761 55.297 25.4761C55.0725 24.7544 55.031 23.9058 54.8925 23.0663C54.7557 22.3455 54.6607 21.523 53.9641 20.8628C53.1784 20.1932 52.1727 20.4827 51.4896 20.7596L52.0452 21.2522C52.676 19.0911 51.5063 16.7478 49.5821 15.701C47.5905 14.5135 44.9692 15.5665 43.7137 17.2023L44.3886 17.1354C42.7432 15.8309 41.0063 14.6393 39.2334 13.5278C32.8174 9.54236 25.9254 6.43972 18.8871 3.82072C18.1 3.53048 17.314 3.24939 16.5287 2.97792Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        "fill-rule": "evenodd",
        "clip-rule": "evenodd",
        d: "M11.6338 14.0731C11.5145 11.1453 15.1172 10.8561 25.0693 16.3388C31.7227 20.0041 50.1298 32.2617 53.4824 34.9198C63.0931 38.2733 72.8334 45.9203 78.834 57.1434C85.5615 69.7264 85.8986 74.5963 85.873 78.3143C89.0626 83.222 86.0027 91.6329 84.2783 95.9813C84.401 106.287 83.0513 126.899 72.8682 144.934C62.6849 162.97 40.6 176.956 32.9932 180.146C44.0353 184.318 52.7468 185.791 54.3418 186.159C42.0728 188.858 13.8539 187.508 8.57812 186.404C8.67626 184.049 10.5829 181.906 11.5244 181.129L30.7871 150.088L28.2715 165.733C27.5908 169.57 28.2784 169.399 30.748 168.206C33.2181 167.012 52.3256 154.545 59.0615 134.593C65.7974 114.641 67.6864 91.3556 57.4521 69.0018C48.1136 48.6045 33.4282 38.0204 28.457 34.5145C25.5334 32.4527 22.5416 29.777 19.9072 26.994C19.9212 26.9877 19.9362 26.9829 19.9502 26.9764C19.8757 26.9232 19.8066 26.8669 19.7393 26.8143C19.4399 26.4958 19.1446 26.1767 18.8555 25.8563C18.4676 25.118 19.0728 24.7511 20.3828 25.4276C33.854 32.3843 57.7412 49.2353 67.6807 74.6757C60.936 47.8153 36.6262 29.4936 21.8525 20.9315C15.2065 17.0798 12.0341 15.7207 11.6611 14.0614C11.6518 14.0649 11.643 14.0695 11.6338 14.0731Z",
        fill: "white"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M83.9612 96.7211C84.7025 76.927 70.1865 55.7459 62.4922 47.7461C68.2198 48.1164 78.7879 59.9794 83.0345 74.7504C90.2354 86.9365 85.3791 91.3211 83.9612 96.7211Z",
        fill: "#E6F6FF"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M33.937 170.5C29.4614 173.129 28.1534 170.414 30.3432 169.274C43.7427 159.653 53.1652 150.766 60.0645 131.13C66.9638 111.493 63.2488 85.4869 60.3299 74.7399C65.9555 73.4662 66.4773 79.0742 66.0351 82.0374C67.4061 81.3295 70.4665 80.816 71.7403 84.4248C73.014 88.0337 71.298 92.0322 70.2808 93.5803C71.4749 98.711 72.0322 113.802 64.7083 133.12C55.5534 157.268 38.4126 167.871 33.937 170.5Z",
        fill: "#E6F6FF"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M91.9635 117.105C93.6163 119.292 93.0584 122.696 92.5728 124.125C92.8506 125.166 93.0383 128.061 91.5669 131.316C90.0955 134.571 86.2738 136.759 84.5469 137.447C86.2003 133.025 89.9985 122.767 91.9635 117.105Z",
        fill: "white"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M2.39211 14.7895C2.9765 14.2464 4.5505 14.1277 8.1358 16.098C10.8808 18.0338 11.3029 21.2521 8.25749 19.2815C5.21204 17.311 1.15516 15.9391 2.39211 14.7895Z",
        fill: "white"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M27.5508 166.047C27.5101 166.309 27.5752 166.577 27.7324 166.79C27.8895 167.004 28.1259 167.146 28.3889 167.187C28.6519 167.227 28.92 167.161 29.1336 167.004C29.3473 166.846 29.489 166.611 29.5281 166.348C29.5281 166.348 29.5281 166.348 29.5281 166.348C29.8372 164.274 30.1463 162.2 30.4555 160.126C30.9631 156.72 31.4706 153.314 31.9782 149.908C32.1442 148.822 30.7246 148.35 30.2061 149.319C23.5517 161.387 15.7744 173.004 7.77671 184.279C6.95864 185.299 7.67522 187.041 9.00428 187.15C24.2261 188.788 39.4441 188.527 54.6973 186.663C55.4413 186.501 55.4242 185.498 54.6754 185.36C50.2272 184.555 45.8003 183.615 41.4024 182.557C39.3769 182.064 37.326 181.557 35.3602 180.962C35.2084 180.914 35.0438 180.929 34.9026 181.003C34.7615 181.077 34.6554 181.204 34.6076 181.355C34.5598 181.507 34.5742 181.671 34.6475 181.813C34.7209 181.954 34.8472 182.061 34.9987 182.109C34.9987 182.109 34.9987 182.109 34.9987 182.109C37.029 182.738 39.0677 183.254 41.1071 183.764C45.5231 184.856 49.9627 185.829 54.4353 186.667L54.4133 185.365C39.5635 187.076 24.152 187.264 9.20526 185.545C9.0781 185.541 8.99885 185.35 9.09205 185.243C17.2239 173.927 25.0396 162.423 31.8772 150.212L30.1051 149.623C29.5759 153.025 29.0468 156.428 28.5177 159.83C28.1954 161.903 27.8731 163.975 27.5508 166.047Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M31.6088 179.978C31.4759 180.045 31.3747 180.163 31.3273 180.304C31.2799 180.446 31.2901 180.6 31.356 180.734C31.4219 180.867 31.5382 180.969 31.6796 181.018C31.821 181.066 31.9759 181.058 32.1099 180.993C32.1099 180.993 32.1099 180.993 32.1099 180.993C32.1744 180.962 32.239 180.93 32.3036 180.899C33.4654 180.336 34.6217 179.76 35.7712 179.17C35.8351 179.137 35.8989 179.104 35.9628 179.071C36.1046 178.998 36.2111 178.872 36.2584 178.72C36.3057 178.567 36.2901 178.401 36.2152 178.259C36.1403 178.117 36.0125 178.01 35.8601 177.962C35.7078 177.915 35.5434 177.931 35.4028 178.007C35.4028 178.007 35.4028 178.007 35.4028 178.007C35.34 178.04 35.2773 178.074 35.2144 178.108C34.0838 178.712 32.9451 179.303 31.7997 179.882C31.7361 179.914 31.6724 179.946 31.6088 179.978Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M38.7572 175.613C38.5271 175.745 38.3592 175.962 38.2908 176.219C38.2223 176.475 38.2589 176.749 38.3922 176.979C38.5254 177.209 38.7444 177.378 39.0006 177.446C39.2569 177.514 39.5294 177.478 39.7585 177.344C39.7585 177.344 39.7585 177.344 39.7585 177.344C41.3871 176.394 42.9966 175.408 44.583 174.381C61.0327 163.953 74.4795 148.152 80.3954 129.438C84.7753 115.574 85.7151 100.842 83.9025 86.4815C83.6152 84.6119 83.3079 82.747 82.638 80.8896C82.5815 80.7411 82.468 80.6209 82.3228 80.5554C82.1776 80.49 82.0127 80.4846 81.8639 80.5406C81.7151 80.5966 81.5947 80.7094 81.5287 80.8544C81.4627 80.9993 81.4567 81.1645 81.5121 81.3135C81.5121 81.3135 81.5121 81.3135 81.5121 81.3135C82.1014 82.9752 82.4088 84.8367 82.6722 86.6579C84.3604 100.785 83.3132 115.428 78.9254 128.951C72.9792 147.275 59.7599 162.588 43.5233 172.732C41.957 173.73 40.3671 174.689 38.7572 175.613Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M69.9587 56.5503C69.9211 56.496 69.8631 56.4587 69.7978 56.4465C69.7324 56.4343 69.6652 56.448 69.6105 56.485C69.5557 56.5221 69.5179 56.5793 69.5049 56.6445C69.492 56.7096 69.5049 56.7774 69.5413 56.8325C69.5413 56.8325 69.5413 56.8325 69.5413 56.8325C69.7372 57.1296 69.9365 57.4376 70.1293 57.7405C73.5627 63.2567 76.665 69.0565 78.983 75.084C79.1023 75.4156 79.2201 75.7618 79.3207 76.0899C79.3596 76.2167 79.4473 76.3222 79.5652 76.3829C79.6831 76.4436 79.8215 76.4546 79.9493 76.4137C80.077 76.3728 80.1834 76.2835 80.2441 76.1656C80.3048 76.0477 80.315 75.9109 80.2731 75.7851C80.1584 75.4401 80.0278 75.0829 79.8967 74.7433C77.3847 68.6353 74.1583 62.9357 70.5721 57.4515C70.3709 57.1509 70.1631 56.8452 69.9587 56.5503Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M57.3361 113.116C57.3421 113.052 57.3217 112.987 57.2804 112.935C57.2391 112.884 57.1802 112.851 57.1157 112.843C57.0512 112.835 56.9861 112.853 56.9336 112.893C56.8812 112.933 56.8457 112.991 56.8359 113.055C56.8359 113.055 56.8359 113.055 56.8359 113.055C56.8281 113.107 56.8203 113.158 56.8123 113.21C56.6693 114.137 56.5052 115.06 56.3014 115.969C56.29 116.019 56.2785 116.07 56.2669 116.12C56.2466 116.208 56.2626 116.3 56.3128 116.375C56.3629 116.451 56.4432 116.504 56.5345 116.522C56.6258 116.54 56.7203 116.522 56.7955 116.472C56.8709 116.422 56.921 116.343 56.9362 116.254C56.9362 116.254 56.9362 116.254 56.9362 116.254C56.9451 116.202 56.9539 116.15 56.9626 116.098C57.1178 115.157 57.2302 114.216 57.3212 113.274C57.3263 113.221 57.3312 113.169 57.3361 113.116Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M47.0924 50.5378C46.9916 50.4194 46.8485 50.3443 46.6933 50.3301C46.538 50.3158 46.3837 50.3633 46.2639 50.4624C46.1442 50.5615 46.0685 50.7042 46.0535 50.8593C46.0384 51.0145 46.0853 51.1692 46.1826 51.2904C46.1826 51.2904 46.1826 51.2904 46.1826 51.2904C47.5749 53.0238 48.8924 54.8152 50.1276 56.6598C59.7832 70.8864 63.7146 88.3146 63.1476 105.377C63.1298 106.012 63.1063 106.653 63.077 107.297C62.3517 129.365 53.3867 151.958 35.0555 164.975C33.2723 166.28 31.4083 167.48 29.4992 168.655C29.3642 168.739 29.267 168.873 29.2296 169.028C29.1922 169.183 29.2176 169.346 29.3002 169.482C29.3828 169.618 29.5161 169.715 29.6709 169.753C29.8256 169.791 29.989 169.766 30.1258 169.685C30.1258 169.685 30.1258 169.685 30.1258 169.685C32.0552 168.554 33.9942 167.362 35.8364 166.069C54.8454 153.161 64.3819 129.846 65.0975 107.39C65.1277 106.733 65.1518 106.081 65.1699 105.433C65.7625 88.0576 61.466 70.1195 51.2503 55.8869C49.945 54.041 48.556 52.2563 47.0924 50.5378Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M38.8224 42.9774C38.9174 43.0606 39.0387 43.113 39.1668 43.1168C39.2948 43.1206 39.4181 43.0763 39.5112 42.9922C39.6043 42.9081 39.6608 42.7898 39.6699 42.6621C39.6791 42.5342 39.6391 42.4083 39.5659 42.3054C39.5659 42.3054 39.5659 42.3054 39.5659 42.3054C39.5012 42.2149 39.4359 42.1255 39.3694 42.0365C38.8574 41.3508 38.2901 40.7065 37.6699 40.1149C36.8428 39.3257 35.9624 38.588 35.0328 37.9183C34.9424 37.8532 34.8516 37.7887 34.7604 37.7249C34.6315 37.6349 34.4724 37.5957 34.316 37.619C34.1596 37.6423 34.0189 37.7256 33.9246 37.8512C33.8302 37.9769 33.7895 38.1352 33.8108 38.2919C33.832 38.4486 33.9141 38.5904 34.0365 38.6891C34.0365 38.6891 34.0365 38.6891 34.0365 38.6891C34.1196 38.7562 34.2024 38.8237 34.285 38.8914C35.1346 39.5886 35.9539 40.32 36.7498 41.0794C37.3464 41.6486 37.9533 42.2093 38.5783 42.7625C38.6594 42.8344 38.7406 42.9057 38.8224 42.9774Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M30.9508 19.2287C30.7925 19.1451 30.6074 19.1292 30.4368 19.1836C30.2661 19.2379 30.1238 19.3583 30.0412 19.518C29.9586 19.6776 29.9425 19.8634 29.9967 20.0341C30.0509 20.2048 30.1708 20.3467 30.3305 20.4276C30.3305 20.4276 30.3305 20.4276 30.3305 20.4276C31.8933 21.2217 33.4458 22.11 34.9674 23.015C41.2108 26.8224 47.4778 30.8519 52.9241 35.6189C52.957 35.6506 53.0601 35.7161 53.1027 35.7326C55.2957 36.5728 57.4339 37.5514 59.4912 38.6779C67.6692 43.0945 74.1089 50.2134 78.4573 58.3136C79.4844 60.2016 80.4563 62.1035 81.346 64.0393C83.3654 68.5099 85.1357 73.3228 84.6993 78.0546C84.6809 78.212 84.767 78.5381 84.8573 78.6682C87.0484 83.2062 85.0681 89.6884 84.4044 95.3486C84.1489 97.127 83.9074 98.9096 83.8239 100.737C83.817 100.901 83.8733 101.061 83.9825 101.183C84.0917 101.306 84.2444 101.38 84.4075 101.389C84.5705 101.399 84.731 101.344 84.8539 101.235C84.9769 101.127 85.0519 100.974 85.0644 100.811C85.0644 100.811 85.0644 100.811 85.0644 100.811C85.2031 99.0722 85.4946 97.3257 85.7997 95.5723C86.513 89.8048 89.132 84.0456 86.322 77.6368L86.48 78.2504C87.0265 72.88 85.1328 67.8586 83.0668 63.249C82.1506 61.2555 81.13 59.3251 80.0427 57.4276C75.3574 49.1523 68.3215 42.2376 59.9987 37.751C57.8977 36.6006 55.7183 35.5987 53.487 34.7349L53.6656 34.8486C48.049 29.9003 41.8855 25.8809 35.6232 21.9321C34.0989 20.9958 32.5449 20.0733 30.9508 19.2287Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M54.8409 158.467C54.7657 158.55 54.7232 158.659 54.725 158.772C54.7268 158.885 54.7724 158.992 54.8523 159.07C54.9321 159.149 55.0401 159.193 55.153 159.193C55.2659 159.193 55.374 159.148 55.456 159.072C55.456 159.072 55.456 159.072 55.456 159.072C55.9606 158.601 56.4735 158.094 56.9585 157.596C61.3602 153.029 65.0475 147.846 68.1541 142.33C71.2423 136.813 73.706 130.916 75.2624 124.787C75.4354 124.105 75.5958 123.424 75.7453 122.737C75.7698 122.624 75.7519 122.505 75.6924 122.406C75.6329 122.306 75.5373 122.234 75.4258 122.205C75.3144 122.176 75.1957 122.192 75.0952 122.25C74.9946 122.308 74.9211 122.403 74.8875 122.513C74.8875 122.513 74.8875 122.513 74.8875 122.513C74.6851 123.177 74.475 123.834 74.2557 124.492C72.2816 130.4 69.6659 136.06 66.6346 141.478C63.5849 146.892 60.1672 152.105 56.1942 156.906C55.7568 157.43 55.2939 157.965 54.8409 158.467Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M75.904 118.032C75.8973 118.14 75.925 118.251 75.9893 118.34C76.0536 118.429 76.1482 118.49 76.2541 118.51C76.36 118.53 76.4702 118.507 76.5622 118.446C76.6543 118.386 76.7197 118.293 76.7522 118.189C76.7522 118.189 76.7522 118.189 76.7522 118.189C76.7732 118.123 76.7936 118.056 76.8134 117.988C76.9923 117.384 77.1289 116.77 77.2221 116.149C77.3153 115.529 77.3683 114.902 77.3804 114.272C77.3817 114.202 77.3826 114.132 77.3829 114.062C77.3832 113.95 77.3472 113.838 77.2747 113.751C77.2023 113.663 77.1005 113.607 76.9899 113.595C76.8793 113.582 76.7675 113.614 76.6773 113.683C76.587 113.752 76.5269 113.852 76.5021 113.962C76.5021 113.962 76.5021 113.962 76.5021 113.962C76.4868 114.029 76.4718 114.096 76.457 114.163C76.3241 114.769 76.2119 115.375 76.1204 115.984C76.029 116.593 75.9614 117.206 75.9177 117.825C75.9128 117.894 75.9083 117.963 75.904 118.032Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M24.5695 16.3138C21.9238 14.8663 18.6019 13.3319 16.6406 12.5625",
        stroke: "black",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M90.9825 118.838C90.9649 118.923 90.9777 119.013 91.0218 119.089C91.0659 119.165 91.1372 119.22 91.2208 119.244C91.3044 119.267 91.3941 119.256 91.4711 119.214C91.5481 119.171 91.6055 119.101 91.6344 119.019C91.6344 119.019 91.6344 119.019 91.6344 119.019C91.8452 118.42 92.0473 117.819 92.2419 117.216L91.4645 117.367C91.5009 117.42 91.5397 117.479 91.5753 117.536C92.0662 118.334 92.3945 119.263 92.554 120.196C92.7784 121.497 92.5938 122.844 92.0036 124.024C91.9495 124.131 91.9469 124.351 91.9967 124.46C93.2701 129.173 89.706 134.357 85.2641 136.694C84.804 136.954 84.3422 137.192 83.8542 137.422L84.3647 137.996C86.758 134.072 88.3932 129.771 89.7643 125.437C89.9781 124.759 90.1851 124.079 90.3869 123.398C90.413 123.31 90.403 123.215 90.3592 123.134C90.3154 123.053 90.2415 122.993 90.1534 122.966C90.0654 122.94 89.9704 122.949 89.8893 122.993C89.8081 123.036 89.7474 123.11 89.7207 123.198C89.7207 123.198 89.7207 123.198 89.7207 123.198C89.5151 123.874 89.3048 124.549 89.088 125.221C87.6983 129.518 86.0529 133.758 83.6822 137.575C83.454 137.946 83.7981 138.333 84.1927 138.149C84.6999 137.915 85.1813 137.672 85.6625 137.405C90.2644 134.952 94.3984 129.818 92.9108 124.038L92.904 124.474C93.5997 123.117 93.8257 121.521 93.565 120.025C93.3782 118.946 92.9736 117.921 92.3194 117.023C92.271 116.958 92.2179 116.89 92.1661 116.828C91.9041 116.51 91.4852 116.579 91.3887 116.98C91.246 117.597 91.1111 118.217 90.9825 118.838Z",
        fill: "black"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        d: "M32.3143 46.5119C32.2632 46.4706 32.1982 46.4495 32.1323 46.4545C32.0664 46.4594 32.0053 46.4899 31.9622 46.5394C31.9191 46.5888 31.8973 46.6535 31.9014 46.7195C31.9055 46.7854 31.9354 46.847 31.9833 46.8919C31.9833 46.8919 31.9833 46.8919 31.9833 46.8919C32.313 47.2011 32.6369 47.5223 32.9557 47.8479C35.2269 50.214 37.4066 52.7313 39.1854 55.4318L39.1068 55.1653C39.1025 56.0617 39.2953 56.9424 39.6281 57.7577C40.4978 59.9015 42.7635 62.3273 45.5172 61.3483C45.9067 61.2072 46.0102 60.8279 45.8951 60.9304C45.8436 62.9691 46.5556 64.9143 48.5391 65.1505C49.0256 65.234 49.5183 65.2477 50.0029 65.202C50.0896 65.1936 50.1704 65.1525 50.2274 65.0861C50.2844 65.0198 50.313 64.9339 50.3068 64.847C50.3005 64.7602 50.2601 64.6792 50.1942 64.6216C50.1284 64.564 50.0425 64.5348 49.9555 64.5388C49.9555 64.5388 49.9555 64.5388 49.9555 64.5388C49.5236 64.5585 49.0923 64.5256 48.6769 64.4353C46.9742 64.1174 45.7564 62.611 45.8105 60.9117C45.7993 60.5612 45.5143 60.3641 45.1885 60.4938C43.2803 61.1966 41.3109 59.2928 40.5528 57.3798C40.2639 56.6724 40.0958 55.9158 40.0899 55.1648C40.0894 55.1004 40.0466 54.9523 40.0112 54.8984C38.1123 52.0986 35.8281 49.6692 33.3693 47.4161C33.0248 47.1068 32.6737 46.8033 32.3143 46.5119Z",
        fill: "black"
      }
    ));
  }

  // pages/set-as-default/app/components/App.jsx
  function App() {
    const { t: t3 } = useTypedTranslation();
    const params = new URLSearchParams(window.location.search);
    const arrowX = params.get("arrow_x");
    const arrowY = params.get("arrow_y");
    A2(() => {
      document.title = t3("tabTitle");
    }, [t3]);
    const arrowStyle = {};
    if (arrowX) arrowStyle.left = `${arrowX}px`;
    if (arrowY) arrowStyle.top = `${arrowY}px`;
    return /* @__PURE__ */ k("main", { class: App_default.layout }, /* @__PURE__ */ k("div", { class: App_default.overlay }, /* @__PURE__ */ k("div", { class: App_default.instructionsWrapper }, /* @__PURE__ */ k("div", { class: App_default.instructionsBar }, /* @__PURE__ */ k("p", { class: App_default.instructionsText }, /* @__PURE__ */ k(Trans, { str: t3("setDefaultInstruction"), values: {} }))), /* @__PURE__ */ k("div", { class: App_default.arrow, style: arrowStyle, "data-testid": "arrow" }, /* @__PURE__ */ k(Arrow, null)))));
  }

  // pages/set-as-default/app/components/Components.module.css
  var Components_default = {
    main: "Components_main"
  };

  // pages/set-as-default/app/components/Components.jsx
  function Components() {
    return /* @__PURE__ */ k("main", { class: Components_default.main }, "Component list here!");
  }

  // shared/call-with-retry.js
  async function callWithRetry(fn, params = {}) {
    const { maxAttempts = 10, intervalMs = 300 } = params;
    let attempt = 1;
    while (attempt <= maxAttempts) {
      try {
        return { value: await fn(), attempt };
      } catch (error) {
        if (attempt === maxAttempts) {
          return { error: `Max attempts reached: ${error}` };
        }
        await new Promise((resolve) => setTimeout(resolve, intervalMs));
        attempt++;
      }
    }
    return { error: "Unreachable: value not retrieved" };
  }

  // pages/set-as-default/app/index.js
  async function init(messaging2, baseEnvironment2) {
    const result = await callWithRetry(() => messaging2.initialSetup());
    if ("error" in result) {
      throw new Error(result.error);
    }
    const init2 = result.value;
    const environment = baseEnvironment2.withEnv(init2.env).withLocale(init2.locale).withLocale(baseEnvironment2.urlParams.get("locale")).withTextLength(baseEnvironment2.urlParams.get("textLength")).withDisplay(baseEnvironment2.urlParams.get("display"));
    const strings = environment.locale === "en" ? set_as_default_default : await fetch(`./locales/${environment.locale}/set-as-default.json`).then((resp) => {
      if (!resp.ok) {
        throw new Error("did not give a result");
      }
      return resp.json();
    }).catch((e3) => {
      console.error("Could not load locale", environment.locale, e3);
      return set_as_default_default;
    });
    const root = document.querySelector("#app");
    if (!root) throw new Error("could not render, root element missing");
    if (environment.display === "app") {
      Q(
        /* @__PURE__ */ k(InlineErrorBoundary, { messaging: messaging2, context: "Set as Default application" }, /* @__PURE__ */ k(
          EnvironmentProvider,
          {
            debugState: environment.debugState,
            injectName: environment.injectName,
            willThrow: environment.willThrow
          },
          /* @__PURE__ */ k(UpdateEnvironment, { search: window.location.search }),
          /* @__PURE__ */ k(TranslationProvider, { translationObject: strings, fallback: set_as_default_default, textLength: environment.textLength }, /* @__PURE__ */ k(App, null), /* @__PURE__ */ k(WillThrow, null))
        )),
        root
      );
    } else if (environment.display === "components") {
      Q(
        /* @__PURE__ */ k(EnvironmentProvider, { debugState: false, injectName: environment.injectName }, /* @__PURE__ */ k(TranslationProvider, { translationObject: strings, fallback: set_as_default_default, textLength: environment.textLength }, /* @__PURE__ */ k(Components, null))),
        root
      );
    }
  }

  // pages/set-as-default/src/index.js
  var SetAsDefaultPage = class {
    /**
     * @param {import("@duckduckgo/messaging").Messaging} messaging
     */
    constructor(messaging2) {
      this.messaging = createTypedMessages(this, messaging2);
    }
    /**
     * @returns {Promise<import('../types/set-as-default.ts').InitialSetupResponse>}
     */
    initialSetup() {
      return this.messaging.request("initialSetup");
    }
    /**
     * @param {{message: string}} params
     */
    reportPageException(params) {
      this.messaging.notify("reportPageException", params);
    }
    /**
     * @param {{message: string}} params
     */
    reportInitException(params) {
      this.messaging.notify("reportInitException", params);
    }
  };
  var baseEnvironment = new Environment().withInjectName(document.documentElement.dataset.platform).withEnv("production");
  var messaging = createSpecialPageMessaging({
    injectName: baseEnvironment.injectName,
    env: baseEnvironment.env,
    pageName: (
      /** @type {string} */
      "set-as-default"
    )
  });
  var page = new SetAsDefaultPage(messaging);
  init(page, baseEnvironment).catch((e3) => {
    console.error(e3);
    const msg = typeof e3?.message === "string" ? e3.message : "unknown init error";
    page.reportInitException({ message: msg });
  });
})();
