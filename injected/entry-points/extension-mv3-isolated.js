/**
 * @module Message bridge for the embedded Chrome MV3 extension. The extension must run it before its other scripts.
 */
import { load, init } from '../src/content-scope-features.js';
import { processConfig, platformSpecificFeatures, getLoadArgs } from '../src/utils.js';
import { ExtensionMessagingConfig } from '../../messaging/index.js';

// @ts-expect-error https://app.asana.com/0/1201614831475344/1203979574128023/f
const config = $BUNDLED_CONFIG$;

const preferences = {
    platform: { name: /** @type {const} */ ('extension') },
    sessionKey: '',
};
const processedConfig = processConfig(config, [], preferences, platformSpecificFeatures);
processedConfig.messagingConfig = new ExtensionMessagingConfig({
    portName: 'injected',
});

load(getLoadArgs(processedConfig));

window.addEventListener(
    'ddg-secret',
    (event) => {
        const messageSecret = /** @type {CustomEvent<unknown>} */ (event).detail;
        if (typeof messageSecret !== 'string' || !messageSecret) return;
        init({ ...processedConfig, messageSecret });
    },
    { once: true },
);
