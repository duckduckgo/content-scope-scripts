/**
 * @module isolated world integration for the embedded Chrome MV3 extension
 *
 * Runs the message bridge: page scripts reach it through `navigator.duckduckgo.createMessageBridge()` in the
 * main world, and it talks to the extension's service worker over a `chrome.runtime` port named `injected`.
 *
 * The extension must register this script to run before its other isolated-world script and before the
 * main-world script, in every top-level document it matches.
 */
import { load, init } from '../src/content-scope-features.js';
import { computeLimitedSiteObject } from '../src/utils.js';
import { ExtensionMessagingConfig } from '../../messaging/index.js';

load({
    platform: {
        name: 'extension',
    },
    site: computeLimitedSiteObject(),
    // @ts-expect-error https://app.asana.com/0/1201614831475344/1203979574128023/f
    bundledConfig: $BUNDLED_CONFIG$,
    messagingContextName: 'contentScopeScripts',
});

// The main-world script announces its secret once, as it starts and before any page script runs. This
// listener is already in place because the extension runs this script first. Propagation is left alone:
// the extension's other isolated-world script listens for the same event and stops it.
window.addEventListener(
    'ddg-secret',
    (event) => {
        const messageSecret = /** @type {CustomEvent<unknown>} */ (event).detail;
        if (typeof messageSecret !== 'string' || !messageSecret) return;
        chrome.runtime.sendMessage(
            {
                messageType: 'registeredContentScript',
                options: {
                    documentUrl: window.location.href,
                },
            },
            (argumentsObject) => {
                // Potentially corrupted site object, don't init
                if (!argumentsObject?.site?.enabledFeatures) return;
                init({
                    ...argumentsObject,
                    messagingContextName: 'contentScopeScripts',
                    messageSecret,
                    messagingConfig: new ExtensionMessagingConfig({
                        portName: 'injected',
                    }),
                });
            },
        );
    },
    { once: true },
);
