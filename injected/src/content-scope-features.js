import { initStringExemptionLists, isFeatureBroken, isGloballyDisabled, platformSpecificFeatures, registerMessageSecret } from './utils';
import { platformSupport } from './features';
import { PerformanceMonitor } from './performance';
import platformFeatures from 'ddg:platformFeatures';
import { registerForURLChanges } from './url-change';

/** @type {LoadArgs | null} */
let initArgs = null;
/** @type {LoadArgs[]} */
const updates = [];
/**
 * @type {Partial<import('./features.js').FeatureMap>}
 */
const _features = {};

const alwaysInitFeatures = new Set(['cookie']);
const performanceMonitor = new PerformanceMonitor();

// Capture document types before page code can alter their prototypes.
const isHTMLDocument =
    document instanceof HTMLDocument || (document instanceof XMLDocument && document.createElement('div') instanceof HTMLDivElement);
const isSVGDocument =
    document instanceof XMLDocument &&
    document.contentType === 'image/svg+xml' &&
    document.documentElement?.localName === 'svg' &&
    document.documentElement.namespaceURI === 'http://www.w3.org/2000/svg';
// Other features assume an HTML document.
const svgFeatures = new Set(['sitePermissionsGeolocation', 'sitePermissionsMediaCapture', 'sitePermissionsGeolocationPolicy']);

/**
 * @typedef {object} LoadArgs
 * @property {import('./content-feature').Site} site
 * @property {import('./utils.js').Platform} platform
 * @property {import('./utils.js').RemoteConfig} [bundledConfig]
 * @property {import('@duckduckgo/messaging').MessagingConfig} [messagingConfig]
 * @property {string} [messageSecret] - optional, used in the messageBridge creation
 * @property {string} messagingContextName - the context name for messaging (e.g. 'contentScopeScripts')
 * @property {Array<{feature: string, cohort: string, subfeature: string}>} [currentCohorts]
 * @property {boolean} [debug]
 * @property {Record<string, unknown>} [featureSettings]
 * @property {import('./content-feature.js').AssetConfig} [assets]
 * @property {Record<string, string[]>} [stringExemptionLists]
 * @property {import('./features/tracker-protection/tracker-resolver.js').TrackerData} [trackerData]
 */

/**
 * @param {LoadArgs} args
 */
export function load(args) {
    const mark = performanceMonitor.mark('load');
    if (!isHTMLDocument && !isSVGDocument) {
        return;
    }

    const importConfig = {
        trackerLookup: import.meta.trackerLookup,
        injectName: import.meta.injectName,
        contentScopeScriptsVersion: import.meta.contentScopeScriptsVersion,
    };

    const bundledFeatureNames = typeof importConfig.injectName === 'string' ? (platformSupport[importConfig.injectName] ?? []) : [];

    // prettier-ignore
    const featuresToLoad = isGloballyDisabled(args)
        // if we're globally disabled, only allow `platformSpecificFeatures`
        ? platformSpecificFeatures
        // if available, use `site.enabledFeatures`. The extension doesn't have `site.enabledFeatures` at this
        // point, which is why we fall back to `bundledFeatureNames`.
        : args.site.enabledFeatures || bundledFeatureNames;

    for (const featureName of bundledFeatureNames) {
        if (!isHTMLDocument && !svgFeatures.has(featureName)) {
            continue;
        }
        if (featuresToLoad.includes(featureName)) {
            const ContentFeature = platformFeatures['ddg_feature_' + featureName];
            if (!ContentFeature) {
                if (args.debug) {
                    console.error('Missing feature constructor for', featureName);
                }
                continue;
            }
            let featureInstance;
            try {
                featureInstance = new ContentFeature(featureName, importConfig, _features, args);
            } catch (error) {
                if (args.debug) {
                    console.error('Failed to construct feature', featureName, error);
                }
                continue;
            }
            // A feature that threw, or that its `additionalCheck` setting disables, is not registered, so its init never runs
            if (!featureInstance.callLoad()) {
                continue;
            }
            // @ts-expect-error - ignore typing for simplicity (avoids introducing runtime proofs for featureName => featureInstance)
            _features[featureName] = featureInstance;
        }
    }
    mark.end();
}

/**
 * Return the features object.
 *
 * Adds a micro delay between features loading with the intent of splitting up
 * the call stack.
 *
 * @returns {Promise<Partial<import('./features.js').FeatureMap>>}
 */
async function getFeatures() {
    // eslint-disable-next-line @typescript-eslint/await-thenable
    await Promise.all(Object.entries(_features));
    return _features;
}

/**
 * @param {any} args
 */
export async function init(args) {
    const mark = performanceMonitor.mark('init');
    /** @type {LoadArgs} */
    initArgs = args;
    if (!isHTMLDocument && !isSVGDocument) {
        return;
    }
    if (args.messageSecret) {
        registerMessageSecret(args.messageSecret);
    }
    initStringExemptionLists(args);
    const features = await getFeatures();
    // use allSettled to ensure the main thread isn't blocked if one of the features fails to init
    await Promise.allSettled(
        Object.entries(features).map(async ([featureName, featureInstance]) => {
            if (!isFeatureBroken(args, featureName) || alwaysInitExtensionFeatures(args, featureName)) {
                // Short term fix to disable the feature whilst we roll out Android adsjs
                if (!isAdditionalCheckEnabled(featureInstance)) {
                    featureInstance.markFeatureAsSkipped('additionalCheck disabled');
                    return;
                }
                await featureInstance.callInit(args);
                // Either listenForUrlChanges or urlChanged ensures the feature listens.
                const hasUrlChangedMethod = 'urlChanged' in featureInstance && typeof featureInstance.urlChanged === 'function';
                if (featureInstance.listenForUrlChanges || hasUrlChangedMethod) {
                    registerForURLChanges((navigationType) => {
                        // The rationale for the two separate call here is to ensure that
                        // extensions to the class don't need to call super.urlChanged()
                        featureInstance.recomputeSiteObject();
                        // Called if the feature instance has a urlChanged method
                        if (hasUrlChangedMethod) {
                            // @ts-expect-error - urlChanged is optional in a way that is hard to uniformly type
                            featureInstance.urlChanged(navigationType);
                        }
                    });
                }
            } else {
                featureInstance.markFeatureAsSkipped('feature is broken or disabled on this site');
            }
        }),
    );
    // Fire off updates that came in faster than the init
    while (updates.length) {
        const update = updates.pop();
        await updateFeaturesInner(update);
    }
    mark.end();
    if (args.debug) {
        performanceMonitor.measureAll();
    }
}

/**
 * @param {LoadArgs} args
 */
export function update(args) {
    if (!isHTMLDocument && !isSVGDocument) {
        return;
    }
    if (initArgs === null) {
        updates.push(args);
        return;
    }
    void updateFeaturesInner(args);
}

/**
 * Update the args for feature instances that opt in to configuration updates.
 * This is useful for applying configuration updates received after initial loading.
 *
 * @param {object} updatedArgs - The new arguments to apply to opted-in features
 */
export async function updateFeatureArgs(updatedArgs) {
    if (!isHTMLDocument && !isSVGDocument) {
        return;
    }

    const features = await getFeatures();
    Object.values(features).forEach((featureInstance) => {
        // Only update features that have opted in to config updates
        if (featureInstance && featureInstance.listenForConfigUpdates) {
            // Update the feature's args
            if (typeof featureInstance.setArgs === 'function') {
                featureInstance.setArgs(updatedArgs);
            }

            // Call the optional onUserPreferencesMerged method if it exists
            if (typeof featureInstance.onUserPreferencesMerged === 'function') {
                featureInstance.onUserPreferencesMerged(updatedArgs);
            }
        }
    });
}

/**
 * A feature's `additionalCheck` setting. A read that throws counts as disabled, so the feature is marked
 * skipped and `_ready` settles for the features awaiting it.
 *
 * @param {import('./content-feature.js').default} featureInstance
 * @returns {boolean}
 */
function isAdditionalCheckEnabled(featureInstance) {
    try {
        return featureInstance.getFeatureSettingEnabled('additionalCheck', 'enabled');
    } catch {
        return false;
    }
}

/**
 * @param {LoadArgs} args
 * @param {string} featureName
 * @returns {boolean}
 */
function alwaysInitExtensionFeatures(args, featureName) {
    return args.platform.name === 'extension' && alwaysInitFeatures.has(featureName);
}

/**
 * @param {LoadArgs | undefined} args
 */
async function updateFeaturesInner(args) {
    const features = await getFeatures();
    Object.entries(features).forEach(([featureName, featureInstance]) => {
        if (initArgs && !isFeatureBroken(initArgs, featureName) && featureInstance.listenForUpdateChanges) {
            featureInstance.update(args);
        }
    });
}
