/**
 * @module message bridge integration for the embedded Chrome MV3 extension
 *
 * Runs the message bridge: page scripts reach it through `navigator.duckduckgo.createMessageBridge()` in the
 * main world, and it talks to the extension's service worker over a `chrome.runtime` port named `injected`.
 *
 * The extension's build writes its bundled privacy config into this script (`$BUNDLED_CONFIG$`), so the bridge
 * starts without asking the service worker for anything. A page whose scripts run straight from cache would
 * otherwise race that round trip and find no bridge.
 *
 * The extension must register this script to run before its other scripts in every top-level document it
 * matches: it takes the main-world script's secret from the same one-shot event as the extension's own
 * isolated-world script, which stops the event.
 */
import { load, init } from '../src/content-scope-features.js';
import { processConfig, platformSpecificFeatures, getLoadArgs } from '../src/utils.js';
import { ExtensionMessagingConfig } from '../../messaging/index.js';

// @ts-expect-error https://app.asana.com/0/1201614831475344/1203979574128023/f
const config = $BUNDLED_CONFIG$;

// No user allowlist: the bridge is a platform feature, which runs whether or not protections are on for the site.
// No session key either: it seeds fingerprinting protections, which don't run here.
const preferences = {
    platform: { name: /** @type {const} */ ('extension') },
    sessionKey: '',
};
const processedConfig = processConfig(config, [], preferences, platformSpecificFeatures);
processedConfig.messagingConfig = new ExtensionMessagingConfig({
    portName: 'injected',
});

load(getLoadArgs(processedConfig));

// The main-world script announces its secret once, as it starts and before any page script runs. This
// listener is already in place because the extension runs this script first. Propagation is left alone:
// the extension's other isolated-world script listens for the same event and stops it.
window.addEventListener(
    'ddg-secret',
    (event) => {
        const messageSecret = /** @type {CustomEvent<unknown>} */ (event).detail;
        if (typeof messageSecret !== 'string' || !messageSecret) return;
        init({ ...processedConfig, messageSecret });
    },
    { once: true },
);
