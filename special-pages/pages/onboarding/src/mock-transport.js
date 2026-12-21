import { TestTransportConfig } from '@duckduckgo/messaging';

/**
 * @typedef {import('../../release-notes/types/release-notes.ts').UpdateMessage} UpdateMessage
 * @typedef {import('../types/onboarding.ts').InitResponse} InitResponse
 * @typedef {import('../types/onboarding.ts').AIModels} AIModels
 * @typedef {import('../types/onboarding.ts').AISearchSettings} AISearchSettings
 * @typedef {import('../types/onboarding.ts').AdBlockingSettings} AdBlockingSettings
 * @typedef {import('../types/onboarding.ts').SearchOrChatMode} SearchOrChatMode
 */

const url = new URL(window.location.href);

/**
 * @type {Pick<InitResponse, 'steps' | 'paths'>}
 */
const segmentedInit = {
    steps: ['welcome', 'getStarted', 'downloadReason'],
    paths: {
        downloadReason: {
            browserPrivately: {
                steps: ['makeDefaultSingle', 'systemSettings', 'customize', 'topSitesPicker', 'addressBarMode', 'searchOrChat'],
            },
            privateAIChat: { steps: ['makeDefaultSingle', 'aiModel', 'systemSettings', 'customize', 'newTabMode', 'searchOrChat'] },
            noAI: {
                steps: [
                    'makeDefaultSingle',
                    'aiSearchSettings',
                    'systemSettings',
                    'customize',
                    'topSitesPicker',
                    'keepDuckAI',
                    'searchOrChat',
                ],
            },
            blockAds: {
                steps: [
                    'makeDefaultSingle',
                    'adBlocking',
                    'systemSettings',
                    'customize',
                    'topSitesPicker',
                    'addressBarMode',
                    'searchOrChat',
                ],
            },
        },
    },
};

/** @type {AIModels} */
const aiModels = {
    models: [
        { id: 'chatgpt', name: 'ChatGPT' },
        { id: 'claude', name: 'Claude' },
        { id: 'gemma', name: 'Gemma' },
    ],
};

/** @type {AISearchSettings} - the noAI defaults */
const aiSearchSettings = { searchAssist: false, hideAIImages: true };

/** @type {AdBlockingSettings} - the blockAds defaults */
const adBlockingSettings = { youTubeAdBlocking: true, cookiePopUpProtection: true, acceptSomeCookies: false };

/** @type {SearchOrChatMode} */
const searchOrChatMode = { mode: 'both' };

export function mockTransport() {
    if (typeof window !== 'undefined' && window.__playwright_01) {
        window.__playwright_01.publishSubscriptionEvent = (/** @type {{ subscriptionName: string; params?: unknown }} */ evt) => {
            window.__playwright_01?.subscriptions
                ?.get(evt.subscriptionName)
                ?.forEach((/** @type {(data: unknown) => void} */ cb) => cb(evt.params));
        };
    }
    return new TestTransportConfig({
        notify(_msg) {
            window.__playwright_01?.mocks?.outgoing?.push?.({ payload: structuredClone(_msg) });
            const msg = /** @type {any} */ (_msg);
            switch (msg.method) {
                case 'setOnboardingInstallOptions':
                case 'setThemeVariant':
                case 'submitQuery':
                case 'addFavorites':
                case 'setSearchAssist':
                case 'setHideAIImages':
                case 'setCookiePopUpProtection':
                case 'setAcceptSomeCookies': {
                    break;
                }
                default: {
                    console.warn('unhandled notification', msg);
                }
            }
        },
        request(_msg) {
            window.__playwright_01?.mocks?.outgoing?.push?.({ payload: structuredClone(_msg) });
            const msg = /** @type {any} */ (_msg);
            switch (msg.method) {
                case 'init': {
                    const stepDefinitions = {};

                    const adBlocking = url.searchParams.get('adBlocking');
                    if (adBlocking === 'placebo' || adBlocking === 'aggressive' || adBlocking === 'youtube') {
                        stepDefinitions.systemSettings = {
                            id: 'systemSettings',
                            kind: 'settings',
                            rows: ['dock', 'import', `${adBlocking}-ad-blocking`],
                        };
                    }

                    const dockVariant = url.searchParams.get('dock');
                    if (dockVariant === 'instructions') {
                        const existing = stepDefinitions.systemSettings;
                        const rows = existing ? [...existing.rows] : ['dock', 'import'];
                        // replace 'dock' with 'dock-instructions'
                        const dockIndex = rows.indexOf('dock');
                        if (dockIndex !== -1) {
                            rows[dockIndex] = 'dock-instructions';
                        }
                        stepDefinitions.systemSettings = {
                            id: 'systemSettings',
                            kind: 'settings',
                            rows,
                        };
                    }

                    const chromeExtension = url.searchParams.get('chromeExtension');
                    if (chromeExtension === 'true') {
                        stepDefinitions.getStarted = {
                            id: 'getStarted',
                            kind: 'info',
                            options: ['chrome-extension-install'],
                        };
                    }

                    const installOptions = /** @type {import('../app/types.js').GetStartedOption[]} */ ([]);
                    if (url.searchParams.get('sideloadExtensions') === 'true') installOptions.push('sideload-extensions');
                    if (url.searchParams.get('openAtStartup') === 'true') installOptions.push('open-at-startup');
                    if (installOptions.length > 0) {
                        stepDefinitions.getStarted = {
                            id: 'getStarted',
                            kind: 'info',
                            options: [...(stepDefinitions.getStarted?.options ?? []), ...installOptions],
                        };
                    }

                    const duckPlayerVariant = url.searchParams.get('duckPlayer');
                    if (duckPlayerVariant === 'ad-free') {
                        stepDefinitions.duckPlayerSingle = {
                            id: 'duckPlayerSingle',
                            kind: 'info',
                            variant: 'ad-free',
                        };
                    }

                    if (url.searchParams.has('theme')) {
                        stepDefinitions.customize = {
                            id: 'customize',
                            kind: 'settings',
                            rows: ['bookmarks', 'session-restore', 'home-shortcut', 'theme'],
                            ...(url.searchParams.has('themeVariant') ? { themeVariant: url.searchParams.get('themeVariant') } : {}),
                        };
                    }

                    return Promise.resolve({
                        stepDefinitions,
                        exclude: [],
                        locale: 'en',
                        env: 'development',
                        ...(url.searchParams.get('segmented') === 'true' ? segmentedInit : {}),
                    });
                }
                case 'shouldShowTopSitesPicker': {
                    if (url.searchParams.get('topSitesPicker') === 'hide') {
                        return Promise.resolve({ show: false });
                    }
                    const existingFavorites = url.searchParams.get('existingFavorites');
                    return Promise.resolve({
                        show: true,
                        ...(existingFavorites ? { existingFavorites: existingFavorites.split(',') } : {}),
                    });
                }
                case 'requestAIModels':
                    return Promise.resolve(aiModels);
                case 'requestAISearchSettings':
                    return Promise.resolve(aiSearchSettings);
                case 'requestAdBlockingSettings':
                    return Promise.resolve(adBlockingSettings);
                case 'requestSearchOrChatMode':
                    return Promise.resolve(searchOrChatMode);
                case 'setDownloadReason':
                case 'setAiModel':
                case 'setDuckAiEnabled':
                case 'setNewTabOpensDuckAi':
                    return Promise.resolve({});
                case 'requestImport':
                case 'requestSetAsDefault':
                case 'requestDockOptIn': {
                    return Promise.resolve({
                        enabled: true,
                    });
                }
                default:
                    return Promise.resolve(null);
            }
        },
        subscribe(_msg, callback) {
            window.__playwright_01?.mocks?.outgoing?.push?.({ payload: structuredClone(_msg) });
            if (!window.__playwright_01) {
                return () => {};
            }
            const msg = /** @type {{ method?: string; subscriptionName?: string }} */ (_msg);
            const name = typeof _msg === 'string' ? _msg : (msg.subscriptionName ?? msg.method ?? 'onConfigUpdate');
            if (!window.__playwright_01.subscriptions) {
                window.__playwright_01.subscriptions = new Map();
            }
            if (!window.__playwright_01.subscriptions.has(name)) {
                window.__playwright_01.subscriptions.set(name, new Set());
            }
            window.__playwright_01.subscriptions.get(name)?.add(callback);
            return () => {
                window.__playwright_01?.subscriptions?.get(name)?.delete(callback);
            };
        },
    });
}
