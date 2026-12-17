import { TestTransportConfig } from '@duckduckgo/messaging';
import { getMockSuggestions, getMockAiChats, getMockOpenTabs, getMockTabContent } from './omnibar.mocks.js';

const url = typeof window !== 'undefined' ? new URL(window.location.href) : new URL('https://example.com');

/** @type {import('../../../types/new-tab.js').LauncherPromo} */
const LAUNCHER_PROMO = {
    message: 'Chat privately outside the browser',
    secondaryText: ' • Add Duck.ai to your menu bar',
    ctaLabel: 'Try Now',
    dismissible: true,
};

/**
 * @param {string} prefix
 * @param {(n: number) => Partial<import('../../../types/new-tab.js').PromptSuggestion>} [extra]
 * @return {import('../../../types/new-tab.js').PromptSuggestion[]}
 */
function placeholderContextualPrompts(prefix, extra) {
    return [1, 2, 3, 4].map((n) => ({
        id: `${prefix.toLowerCase().replace(/ /g, '-')}-${n}`,
        label: `${prefix} suggestion ${n}`,
        text: `${prefix} suggestion ${n} text`,
        ...extra?.(n),
    }));
}

/** @type {import('../../../types/new-tab.js').PromptSuggestions} */
const CONTEXTUAL_PROMPTS = {
    image: placeholderContextualPrompts('Image'),
    file: placeholderContextualPrompts('File'),
    createImage: placeholderContextualPrompts('Create image', (n) => {
        const text = `Create image suggestion ${n} with a placeholder`;
        return { text, selection: { start: text.indexOf('a placeholder'), length: 'a placeholder'.length } };
    }),
};

/**
 * Reads a URL query param as a boolean. Returns null if absent or not 'true'/'false'.
 * @param {string} param
 * @return {boolean | null}
 */
function parseBooleanQueryParam(param) {
    const value = url.searchParams.get(param);
    if (value === 'true') return true;
    if (value === 'false') return false;
    return null;
}

/** @type {ReadonlyArray<import('../../../types/new-tab.ts').ReasoningEffort>} */
const REASONING_EFFORTS = ['none', 'minimal', 'low', 'medium', 'high', 'extended'];

/**
 * Reads a URL query param as a ReasoningEffort. Returns null if absent or invalid.
 * @param {string} param
 * @return {import('../../../types/new-tab.ts').ReasoningEffort | null}
 */
function parseReasoningEffortQueryParam(param) {
    const value = url.searchParams.get(param);
    return REASONING_EFFORTS.find((effort) => effort === value) ?? null;
}

/** @type {import('../../../types/new-tab.ts').ReasoningEffortOption} */
const FAST_EFFORT = { id: 'none', name: 'Fast', description: 'Answers quickly', isAvailable: true };
/** @type {import('../../../types/new-tab.ts').ReasoningEffortOption} */
const REASONING_EFFORT = { id: 'low', name: 'Reasoning', description: 'For complex tasks', isAvailable: true };
/** @type {import('../../../types/new-tab.ts').ReasoningEffortOption} */
const EXTENDED_EFFORT_UNAVAILABLE = {
    id: 'medium',
    name: 'Extended Reasoning',
    description: 'For analytical tasks',
    isAvailable: false,
    upsell: 'subscribe',
    gatedSectionHeader: 'Try for Free',
};
/** @type {import('../../../types/new-tab.ts').ReasoningEffortOption} */
const EXTENDED_EFFORT_UPGRADE = { ...EXTENDED_EFFORT_UNAVAILABLE, upsell: 'upgrade', gatedSectionHeader: 'Pro Plan Exclusive' };
/** @type {import('../../../types/new-tab.ts').ReasoningEffortOption} */
const EXTENDED_EFFORT_AVAILABLE = { ...EXTENDED_EFFORT_UNAVAILABLE, isAvailable: true, upsell: undefined, gatedSectionHeader: undefined };
/** @type {import('../../../types/new-tab.ts').ReasoningEffortOption} */
const HIGH_EFFORT_UPGRADE = {
    id: 'high',
    name: 'High Reasoning',
    description: 'For the hardest tasks',
    isAvailable: false,
    upsell: 'upgrade',
    gatedSectionHeader: 'Pro Plan Exclusive',
};
/** @type {import('../../../types/new-tab.ts').ReasoningEffortOption} */
const HIGH_EFFORT_SAME_GATED_SECTION = {
    ...HIGH_EFFORT_UPGRADE,
    upsell: 'subscribe',
    gatedSectionHeader: undefined,
};

export function omnibarMockTransport() {
    const navigatedPage = { title: 'New page in the same tab', url: 'https://example.com/new-page' };
    /** @type {import('../../../types/new-tab.ts').OmnibarConfig} */
    const config = {
        mode: 'search',
        isEligibleForFreeTrial: true,
        enableAi: true,
        showAiSetting: true,
        showCustomizePopover: false,
        enableRecentAiChats: false,
        enableAiChatTools: false,
        enablePdfInspection: parseBooleanQueryParam('omnibar.enablePdfInspection') ?? true,
        showAttachmentPrivacyDisclaimer: false,
        aiModelSections: [
            {
                items: [
                    {
                        id: 'gpt-4o-mini',
                        name: 'GPT-4o mini',
                        shortName: '4o-mini',
                        description: 'Solid but hits limits sooner',
                        isAvailable: true,
                        accessTier: 'free',
                        supportsImageUpload: true,
                        supportedTools: ['WebSearch'],
                    },
                    {
                        id: 'gpt-5-mini',
                        name: 'GPT-5 mini',
                        shortName: 'GPT-5',
                        description: 'Best for everyday use',
                        isAvailable: true,
                        accessTier: 'free',
                        supportsImageUpload: true,
                        supportedTools: ['WebSearch', 'GenerateImage'],
                        reasoningEfforts: [FAST_EFFORT, REASONING_EFFORT],
                    },
                    {
                        id: 'openai_gpt-oss-120b',
                        name: 'GPT-OSS 120B',
                        shortName: 'GPT-OSS',
                        isAvailable: true,
                        accessTier: 'free',
                        supportsImageUpload: false,
                        supportedTools: [],
                    },
                    {
                        id: 'meta-llama_Llama-4-Scout-17B-16E-Instruct',
                        name: 'Llama 4 Scout',
                        shortName: 'Scout',
                        isAvailable: true,
                        accessTier: 'free',
                        supportsImageUpload: false,
                        supportedTools: [],
                    },
                    {
                        id: 'claude-haiku-4-5',
                        name: 'Claude Haiku 4.5',
                        shortName: 'Haiku 4.5',
                        description: 'Solid but hits limits sooner',
                        isAvailable: true,
                        accessTier: 'free',
                        supportsImageUpload: true,
                        supportedFileTypes: ['application/pdf'],
                        supportedTools: ['WebSearch'],
                        reasoningEfforts: [FAST_EFFORT, REASONING_EFFORT, EXTENDED_EFFORT_UNAVAILABLE],
                    },
                    {
                        id: 'mistralai_Mistral-Small-24B-Instruct-2501',
                        name: 'Mistral Small 3',
                        shortName: 'Mistral',
                        isAvailable: true,
                        accessTier: 'free',
                        supportsImageUpload: false,
                        supportedTools: [],
                        // Demonstrates the 'upgrade' upsell (existing subscriber gated behind a higher tier).
                        reasoningEfforts: [FAST_EFFORT, REASONING_EFFORT, EXTENDED_EFFORT_UPGRADE],
                    },
                    {
                        id: 'claude-3-5-haiku-latest',
                        name: 'Claude 3.5 Haiku',
                        shortName: 'Claude 3.5 Haiku',
                        isAvailable: true,
                        accessTier: 'free',
                        supportsImageUpload: true,
                        supportedTools: ['WebSearch'],
                    },
                    {
                        id: 'tinfoil/gemma4-31b',
                        name: 'Gemma 4 31B',
                        shortName: 'Gemma',
                        isAvailable: true,
                        accessTier: 'free',
                        supportsImageUpload: false,
                        supportedTools: [],
                    },
                ],
            },
            {
                header: 'Subscriber Exclusive',
                items: [
                    {
                        id: 'gpt-4o',
                        name: 'GPT-4o',
                        shortName: 'GPT-4o',
                        isAvailable: false,
                        upsell: /** @type {const} */ ('subscribe'),
                        accessTier: 'plus',
                        supportsImageUpload: true,
                        supportedTools: ['WebSearch'],
                    },
                    {
                        id: 'gpt-5_2',
                        name: 'GPT-5.2',
                        shortName: 'GPT-5.2',
                        isAvailable: false,
                        upsell: /** @type {const} */ ('subscribe'),
                        accessTier: 'plus',
                        supportsImageUpload: true,
                        supportedTools: ['WebSearch'],
                        reasoningEfforts: [FAST_EFFORT, REASONING_EFFORT, EXTENDED_EFFORT_AVAILABLE],
                    },
                    {
                        id: 'claude-sonnet-4-5',
                        name: 'Claude Sonnet 4.5',
                        shortName: 'Sonnet 4.5',
                        isAvailable: false,
                        upsell: /** @type {const} */ ('subscribe'),
                        accessTier: 'plus',
                        supportsImageUpload: true,
                        supportedFileTypes: ['application/pdf'],
                        supportedTools: ['WebSearch'],
                        reasoningEfforts: [FAST_EFFORT, REASONING_EFFORT],
                    },
                    {
                        id: 'meta-llama_Llama-4-Maverick-17B-128E-Instruct-FP8',
                        name: 'Llama 4 Maverick',
                        shortName: 'Maverick',
                        isAvailable: false,
                        upsell: /** @type {const} */ ('subscribe'),
                        accessTier: 'plus',
                        supportsImageUpload: false,
                        supportedTools: [],
                    },
                    {
                        id: 'claude-opus-4-6',
                        name: 'Claude Opus 4.6',
                        shortName: 'Opus 4.6',
                        isAvailable: false,
                        upsell: /** @type {const} */ ('subscribe'),
                        accessTier: 'pro',
                        supportsImageUpload: true,
                        supportedTools: ['WebSearch'],
                        reasoningEfforts: [FAST_EFFORT, REASONING_EFFORT, EXTENDED_EFFORT_AVAILABLE],
                    },
                    {
                        id: 'claude-sonnet-4',
                        name: 'Claude 4 Sonnet',
                        shortName: 'Claude 4 Sonnet',
                        isAvailable: false,
                        upsell: /** @type {const} */ ('subscribe'),
                        accessTier: 'pro',
                        supportsImageUpload: true,
                        supportedTools: ['WebSearch'],
                    },
                ],
            },
        ],
        showViewAllAiChats: false,
        enableVoiceChatAccess: false,
        enableCustomizeResponses: false,
        customizeSubLabel: undefined,
        hasCustomization: false,
        customizationActive: false,
        enableAskAiSuggestion: true,
        enableAttachTabs: false,
        showSuggestedPrompts: false,
        attachmentLimits: {
            tabs: {
                maxAttached: 3,
            },
            files: {
                maxPerConversation: 3,
                maxFileSizeMB: 3,
                maxTotalFileSizeBytes: 75 * 1024 * 1024,
                maxPagesPerFile: 100,
            },
            images: {
                maxPerTurn: 3,
                maxPerConversation: 10,
                maxInputCharsWithAttachments: 30000,
            },
        },
        enableAiChatDeletion: false,
        enableSearchSuggestionDeletion: false,
    };

    /** @type {Map<string, (d: any) => void>} */
    const subs = new Map();

    /** @type {Set<string>} Tracks deleted chats so re-fetches exclude them */
    const deletedChatIds = new Set();

    /** Device-wide count for exercising the cap. */
    let attachmentPrivacyDisplays = 0;

    return new TestTransportConfig({
        notify(_msg) {
            /** @type {import('../../../types/new-tab.ts').NewTabMessages['notifications']} */
            const msg = /** @type {any} */ (_msg);
            switch (msg.method) {
                case 'omnibar_setConfig': {
                    Object.assign(config, msg.params);
                    subs.get('omnibar_onConfigUpdate')?.(config);
                    break;
                }
                case 'omnibar_setCustomizeResponsesActive': {
                    config.customizationActive = msg.params.active;
                    subs.get('omnibar_onConfigUpdate')?.(config);
                    break;
                }
                case 'omnibar_dismissUsageLimits': {
                    config.usageLimits = null;
                    subs.get('omnibar_onConfigUpdate')?.(config);
                    break;
                }
                case 'omnibar_launcherPromoShown': {
                    console.warn('Mock: launcherPromoShown');
                    break;
                }
                case 'omnibar_promptSuggestionsShown': {
                    console.warn('Mock: promptSuggestionsShown', msg.params);
                    break;
                }
                case 'omnibar_promptSuggestionClicked': {
                    console.warn('Mock: promptSuggestionClicked', msg.params);
                    break;
                }
                case 'omnibar_selectLauncherPromoCta':
                case 'omnibar_dismissLauncherPromo': {
                    config.launcherPromo = null;
                    subs.get('omnibar_onConfigUpdate')?.(config);
                    break;
                }
                case 'omnibar_dismissCreateImageModelSwitch': {
                    config.createImageModelSwitch = null;
                    subs.get('omnibar_onConfigUpdate')?.(config);
                    break;
                }
                case 'omnibar_setImageGenerationActive': {
                    if (config.enableUpdatedCreateImage !== true) break;

                    config.createImageModelSwitch = null;
                    if (msg.params.active) {
                        const models = config.aiModelSections?.flatMap((section) => section.items) ?? [];
                        const previousModelId = msg.params.modelId ?? config.selectedModelId;
                        const previousModel =
                            models.find((model) => model.id === previousModelId && model.isAvailable) ??
                            models.find((model) => model.isAvailable);
                        const imageModel = previousModel?.supportedTools?.includes('GenerateImage')
                            ? previousModel
                            : (models.find((model) => model.id === config.imageGenerationModelId && model.isAvailable) ??
                              models.find((model) => model.isAvailable && model.supportedTools?.includes('GenerateImage')));

                        if (previousModel && imageModel && previousModel.id !== imageModel.id) {
                            // With per-tab picks the page switches its own tab; native only builds the notice.
                            if (config.enablePerTabModelPick !== true) config.selectedModelId = imageModel.id;
                            const hasExtraPrivacy = previousModel.id.includes('gpt-oss') || previousModel.id.startsWith('tinfoil/');
                            config.createImageModelSwitch = {
                                message: `Now using ${imageModel.shortName}`,
                                secondaryText: hasExtraPrivacy
                                    ? `${previousModel.shortName} can't create images. Its extra privacy protections won't apply until you switch back.`
                                    : `${previousModel.shortName} doesn't support image creation.`,
                                dismissible: true,
                            };
                        }
                    }
                    subs.get('omnibar_onConfigUpdate')?.(config);
                    break;
                }
                case 'omnibar_attachmentPrivacyDisclaimerShown': {
                    attachmentPrivacyDisplays += 1;
                    config.showAttachmentPrivacyDisclaimer = attachmentPrivacyDisplays < 3;
                    // Mirror native's config push after each display.
                    subs.get('omnibar_onConfigUpdate')?.(config);
                    break;
                }
                case 'omnibar_openAttachmentPrivacyLearnMore': {
                    console.warn('Mock: openAttachmentPrivacyLearnMore');
                    break;
                }
                case 'omnibar_selectUsageLimitsCta': {
                    console.warn('Mock: selectUsageLimitsCta', msg.params);
                    if (msg.params?.modelId && config.enablePerTabModelPick !== true) {
                        config.selectedModelId = msg.params.modelId;
                    }
                    config.usageLimits = null;
                    subs.get('omnibar_onConfigUpdate')?.(config);
                    break;
                }
                case 'omnibar_removeSuggestion': {
                    console.log('Mock: removing suggestion', msg.params.url);
                    break;
                }
                case 'omnibar_selectModel':
                case 'omnibar_selectReasoningEffort':
                case 'omnibar_viewAllAIChats':
                case 'omnibar_openAiChat':
                case 'omnibar_openCustomizeResponses':
                case 'omnibar_openPrivacyTerms':
                case 'omnibar_openSuggestion':
                case 'omnibar_submitSearch':
                case 'omnibar_submitChat':
                    console.warn('notification (no-op in mock)', msg.method, msg.params);
                    break;
                case 'omnibar_showSubscriptionUpsell':
                    // Placeholder until native ships the real flow.
                    globalThis.alert?.(`Show subscription upsell (Try for free) — source: ${msg.params?.source}`);
                    break;
                case 'omnibar_showSubscriptionUpgrade':
                    // Placeholder until native ships the real flow.
                    globalThis.alert?.(`Show subscription upgrade (Upgrade) — source: ${msg.params?.source}`);
                    break;
                default: {
                    console.warn('unhandled notification', msg);
                }
            }
        },
        subscribe(_msg, cb) {
            /** @type {import('../../../types/new-tab.ts').NewTabMessages['subscriptions']['subscriptionEvent']} */
            const sub = /** @type {any} */ (_msg.subscriptionName);
            if (sub === 'omnibar_onConfigUpdate' || sub === 'omnibar_onUserDefaultModelChange') {
                subs.set(sub, cb);
                return () => {};
            }
            console.warn('unhandled sub', sub);
            return () => {};
        },
        async request(_msg) {
            /** @type {import('../../../types/new-tab.ts').NewTabMessages['requests']} */
            const msg = /** @type {any} */ (_msg);
            switch (msg.method) {
                case 'omnibar_getConfig': {
                    const configDelay = parseInt(url.searchParams.get('omnibar.configDelay') ?? '', 10);
                    if (configDelay > 0) {
                        await new Promise((resolve) => setTimeout(resolve, configDelay));
                    }
                    const modeOverride = url.searchParams.get('omnibar.mode');
                    if (modeOverride === 'search' || modeOverride === 'ai') {
                        config.mode = modeOverride;
                    }
                    config.isEligibleForFreeTrial =
                        parseBooleanQueryParam('omnibar.isEligibleForFreeTrial') ?? config.isEligibleForFreeTrial;
                    config.enableAi = parseBooleanQueryParam('omnibar.enableAi') ?? config.enableAi;
                    config.showAiSetting = parseBooleanQueryParam('omnibar.showAiSetting') ?? config.showAiSetting;
                    config.showCustomizePopover = parseBooleanQueryParam('omnibar.showCustomizePopover') ?? config.showCustomizePopover;
                    config.enableRecentAiChats = parseBooleanQueryParam('omnibar.enableRecentAiChats') ?? config.enableRecentAiChats;
                    config.enableAiChatTools = parseBooleanQueryParam('omnibar.enableAiChatTools') ?? config.enableAiChatTools;
                    config.enableImageGeneration = parseBooleanQueryParam('omnibar.enableImageGeneration') ?? config.enableImageGeneration;
                    config.enableUpdatedCreateImage =
                        parseBooleanQueryParam('omnibar.enableUpdatedCreateImage') ?? config.enableUpdatedCreateImage;
                    config.enableWebSearch = parseBooleanQueryParam('omnibar.enableWebSearch') ?? config.enableWebSearch;
                    config.selectedModelId = url.searchParams.get('omnibar.selectedModelId') ?? config.selectedModelId;
                    config.enablePerTabModelPick = parseBooleanQueryParam('omnibar.enablePerTabModelPick') ?? config.enablePerTabModelPick;
                    config.imageGenerationModelId = url.searchParams.get('omnibar.imageGenerationModelId') ?? config.imageGenerationModelId;
                    if (parseBooleanQueryParam('omnibar.subscription') === true) {
                        config.aiModelSections = config.aiModelSections?.map((section) => ({
                            ...section,
                            items: section.items.map((item) => ({
                                ...item,
                                isAvailable: true,
                                reasoningEfforts: item.reasoningEfforts?.map((effort) => ({ ...effort, isAvailable: true })),
                            })),
                        }));
                    }
                    // Mock the service-level inert state: gated rows remain, but with no
                    // upsell target or section headers.
                    if (parseBooleanQueryParam('omnibar.upsellDisabled') === true) {
                        config.aiModelSections = config.aiModelSections?.map((section) => ({
                            header: section.items.every((model) => !model.isAvailable) ? undefined : section.header,
                            items: section.items.map((item) => ({
                                ...item,
                                upsell: undefined,
                                reasoningEfforts: item.reasoningEfforts?.map((effort) => ({
                                    ...effort,
                                    upsell: undefined,
                                    gatedSectionHeader: undefined,
                                })),
                            })),
                        }));
                    }
                    if (url.searchParams.get('omnibar.modelUpsell') === 'upgrade') {
                        config.aiModelSections = config.aiModelSections?.map((section) => ({
                            ...section,
                            items: section.items.every((model) => !model.isAvailable)
                                ? section.items.map((item) => ({ ...item, upsell: /** @type {const} */ ('upgrade') }))
                                : section.items,
                        }));
                    }
                    if (parseBooleanQueryParam('omnibar.multipleModelUpsells') === true) {
                        config.aiModelSections = config.aiModelSections?.flatMap((section) => {
                            if (!section.items.every((model) => !model.isAvailable)) return [section];

                            const midpoint = Math.ceil(section.items.length / 2);
                            return [
                                { ...section, items: section.items.slice(0, midpoint) },
                                {
                                    header: 'Pro Plan Exclusive',
                                    items: section.items
                                        .slice(midpoint)
                                        .map((item) => ({ ...item, upsell: /** @type {const} */ ('upgrade') })),
                                },
                            ];
                        });
                    }
                    if (parseBooleanQueryParam('omnibar.mixedModelAccess') === true) {
                        config.aiModelSections = config.aiModelSections?.map((section) => {
                            if (!section.items.every((model) => !model.isAvailable)) return section;

                            return {
                                ...section,
                                items: section.items.map((item, index) => {
                                    if (index === 0) return { ...item, isAvailable: true, upsell: undefined };
                                    if (index === 1) return { ...item, upsell: /** @type {const} */ ('subscribe') };
                                    if (index === 2) return { ...item, upsell: /** @type {const} */ ('upgrade') };
                                    return item;
                                }),
                            };
                        });
                    }
                    const modelSectionCta = url.searchParams.get('omnibar.modelSectionCta');
                    if (modelSectionCta === 'subscribe' || modelSectionCta === 'upgrade') {
                        config.aiModelSections = config.aiModelSections?.map((section) => {
                            if (!section.items.some((model) => !model.isAvailable)) return section;
                            return {
                                header: modelSectionCta === 'upgrade' ? 'Pro Plan Exclusive.' : 'Unlock with subscription.',
                                cta: {
                                    label:
                                        modelSectionCta === 'upgrade'
                                            ? 'Upgrade'
                                            : config.isEligibleForFreeTrial === false
                                              ? 'Subscribe'
                                              : 'Try for free',
                                    upsell: modelSectionCta,
                                },
                                items: section.items
                                    .filter((item) => modelSectionCta !== 'upgrade' || item.accessTier === 'pro')
                                    .map((item) => ({
                                        ...item,
                                        upsell: item.upsell ? modelSectionCta : undefined,
                                    })),
                            };
                        });
                    }
                    const reasoningSections = url.searchParams.get('omnibar.reasoningSections');
                    if (reasoningSections === 'first-gated' || reasoningSections === 'multiple' || reasoningSections === 'grouped') {
                        config.aiModelSections = config.aiModelSections?.map((section) => ({
                            ...section,
                            items: section.items.map((item) => {
                                if (item.id !== 'claude-haiku-4-5') return item;
                                return {
                                    ...item,
                                    reasoningEfforts:
                                        reasoningSections === 'first-gated'
                                            ? [EXTENDED_EFFORT_UNAVAILABLE, REASONING_EFFORT]
                                            : reasoningSections === 'grouped'
                                              ? [FAST_EFFORT, EXTENDED_EFFORT_UNAVAILABLE, HIGH_EFFORT_SAME_GATED_SECTION]
                                              : [FAST_EFFORT, EXTENDED_EFFORT_UNAVAILABLE, REASONING_EFFORT, HIGH_EFFORT_UPGRADE],
                                };
                            }),
                        }));
                    }
                    config.selectedReasoningEffort =
                        parseReasoningEffortQueryParam('omnibar.selectedReasoningEffort') ?? config.selectedReasoningEffort;
                    config.showViewAllAiChats = parseBooleanQueryParam('omnibar.showViewAllAiChats') ?? config.showViewAllAiChats;
                    config.enableVoiceChatAccess = parseBooleanQueryParam('omnibar.enableVoiceChatAccess') ?? config.enableVoiceChatAccess;
                    config.enableAskAiSuggestion = parseBooleanQueryParam('omnibar.enableAskAiSuggestion') ?? config.enableAskAiSuggestion;
                    config.enableAttachTabs = parseBooleanQueryParam('omnibar.enableAttachTabs') ?? config.enableAttachTabs;
                    config.showSuggestedPrompts = parseBooleanQueryParam('omnibar.showSuggestedPrompts') ?? config.showSuggestedPrompts;
                    // Comma-separated, e.g. `omnibar.screenshotModes=dragToSelect,selectWindowOrDisplay`
                    const screenshotModes = url.searchParams.get('omnibar.screenshotModes');
                    if (screenshotModes !== null) {
                        config.screenshotModes = /** @type {import('../../../types/new-tab.js').ScreenshotMode[]} */ (
                            screenshotModes.split(',').filter(Boolean)
                        );
                    }
                    config.enablePastedAttachments =
                        parseBooleanQueryParam('omnibar.enablePastedAttachments') ?? config.enablePastedAttachments;
                    config.enablePastedText = parseBooleanQueryParam('omnibar.enablePastedText') ?? config.enablePastedText;
                    // e.g. `omnibar.pasteConversionThreshold=10&omnibar.maxCharacters=30`; either one alone keeps the other's default.
                    const pasteConversionThreshold = parseInt(url.searchParams.get('omnibar.pasteConversionThreshold') ?? '', 10);
                    const maxCharacters = parseInt(url.searchParams.get('omnibar.maxCharacters') ?? '', 10);
                    if (pasteConversionThreshold > 0 || maxCharacters > 0) {
                        config.pastedTextLimits = {
                            pasteConversionThreshold: pasteConversionThreshold > 0 ? pasteConversionThreshold : 4000,
                            maxCharacters: maxCharacters > 0 ? maxCharacters : 16000,
                        };
                    }
                    config.showAttachmentPrivacyDisclaimer =
                        parseBooleanQueryParam('omnibar.showAttachmentPrivacyDisclaimer') ?? config.showAttachmentPrivacyDisclaimer;
                    config.enableCustomizeResponses =
                        parseBooleanQueryParam('omnibar.enableCustomizeResponses') ?? config.enableCustomizeResponses;
                    config.customizeSubLabel = url.searchParams.get('omnibar.customizeSubLabel') ?? config.customizeSubLabel;
                    config.hasCustomization = parseBooleanQueryParam('omnibar.hasCustomization') ?? config.hasCustomization;
                    config.customizationActive = parseBooleanQueryParam('omnibar.customizationActive') ?? config.customizationActive;
                    if (config.attachmentLimits) {
                        const imageMaxPerTurn = parseInt(url.searchParams.get('omnibar.imageMaxPerTurn') ?? '', 10);
                        if (imageMaxPerTurn > 0 && config.attachmentLimits.images)
                            config.attachmentLimits.images.maxPerTurn = imageMaxPerTurn;
                        const imageMaxInputChars = parseInt(url.searchParams.get('omnibar.imageMaxInputChars') ?? '', 10);
                        if (imageMaxInputChars > 0 && config.attachmentLimits.images)
                            config.attachmentLimits.images.maxInputCharsWithAttachments = imageMaxInputChars;
                        const fileMaxPerConversation = parseInt(url.searchParams.get('omnibar.fileMaxPerConversation') ?? '', 10);
                        if (fileMaxPerConversation > 0 && config.attachmentLimits.files)
                            config.attachmentLimits.files.maxPerConversation = fileMaxPerConversation;
                        const fileMaxFileSizeMB = parseInt(url.searchParams.get('omnibar.fileMaxFileSizeMB') ?? '', 10);
                        if (fileMaxFileSizeMB > 0 && config.attachmentLimits.files)
                            config.attachmentLimits.files.maxFileSizeMB = fileMaxFileSizeMB;
                        const fileMaxPages = Number(url.searchParams.get('omnibar.fileMaxPagesPerFile'));
                        if (fileMaxPages > 0 && config.attachmentLimits.files) config.attachmentLimits.files.maxPagesPerFile = fileMaxPages;
                        if (url.searchParams.get('omnibar.fileAttachmentsUnavailable') === 'true') config.fileAttachmentsUnavailable = true;
                        const tabMaxAttached = parseInt(url.searchParams.get('omnibar.tabMaxAttached') ?? '', 10);
                        if (tabMaxAttached > 0 && config.attachmentLimits.tabs) config.attachmentLimits.tabs.maxAttached = tabMaxAttached;
                    }
                    config.enableAiChatDeletion = parseBooleanQueryParam('omnibar.enableAiChatDeletion') ?? config.enableAiChatDeletion;
                    config.enableSearchSuggestionDeletion =
                        parseBooleanQueryParam('omnibar.enableSearchSuggestionDeletion') ?? config.enableSearchSuggestionDeletion;
                    config.requiresAiTermsAcceptance =
                        parseBooleanQueryParam('omnibar.requiresAiTermsAcceptance') ?? config.requiresAiTermsAcceptance;
                    if (parseBooleanQueryParam('omnibar.promptSuggestions') === true) {
                        config.promptSuggestions = CONTEXTUAL_PROMPTS;
                    }
                    if (parseBooleanQueryParam('omnibar.launcherPromo') === true) {
                        config.launcherPromo = LAUNCHER_PROMO;
                    }
                    // omnibar.usageLimits=false hides; approaching|reached|reached-switch set presets.
                    const usageLimitsPreset = url.searchParams.get('omnibar.usageLimits');
                    if (usageLimitsPreset === 'false') {
                        config.usageLimits = null;
                    } else if (usageLimitsPreset === 'approaching') {
                        config.usageLimits = {
                            message: '75% of weekly limit',
                            secondaryText: ' • Resets in 2d',
                            dismissible: true,
                            icon: 'ring',
                            percent: 75,
                            severity: 'warning',
                            cta: {
                                label: 'Switch to GPT-4o mini',
                                leadingIcon: 'convert',
                                primaryModelId: 'gpt-4o-mini',
                                showMenu: true,
                                menuHeader: 'Switch to a more efficient model',
                                alternatives: [
                                    { id: 'gpt-5-mini', name: 'GPT-5 mini' },
                                    { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
                                    { id: 'openai_gpt-oss-120b', name: 'GPT-OSS 120B' },
                                ],
                            },
                        };
                    } else if (usageLimitsPreset === 'reached') {
                        config.usageLimits = {
                            message: 'Weekly usage limit reached',
                            secondaryText: ' • Resets in 2d',
                            dismissible: false,
                            icon: 'alert',
                            blocksPrompt: true,
                            cta: {
                                label: 'Try DuckDuckGo Subscription',
                                leadingIcon: 'none',
                                showMenu: false,
                            },
                        };
                    } else if (usageLimitsPreset === 'reached-switch') {
                        config.usageLimits = {
                            message: 'Weekly usage limit reached',
                            secondaryText: ' • Resets in 2d',
                            dismissible: false,
                            icon: 'alert',
                            blocksPrompt: true,
                            cta: {
                                label: 'Switch to free model',
                                leadingIcon: 'none',
                                primaryModelId: 'gpt-4o-mini',
                                showMenu: true,
                                alternatives: [
                                    { id: 'gpt-4o-mini', name: 'GPT-4o mini' },
                                    { id: 'gpt-5-mini', name: 'GPT-5 mini' },
                                    { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
                                ],
                            },
                        };
                    }
                    return config;
                }
                case 'omnibar_getSuggestions': {
                    const delay = parseInt(url.searchParams.get('omnibar.suggestionsDelay') ?? '', 10);
                    await new Promise((resolve) => setTimeout(resolve, delay > 0 ? delay : 100)); // Simulate network delay
                    return getMockSuggestions(msg.params.term);
                }
                case 'omnibar_getAiChats': {
                    await new Promise((resolve) => setTimeout(resolve, 100));
                    const result = getMockAiChats(msg.params.query);
                    // Filter out chats that were deleted in this session
                    result.chats = result.chats.filter((chat) => !deletedChatIds.has(chat.chatId));
                    return result;
                }
                case 'omnibar_confirmDeleteAiChat': {
                    // Simulates the native confirmation dialog for deleting a chat
                    /** @type {{ action: string }} */
                    let response;

                    if (window.__playwright_01?.mockResponses?.omnibar_confirmDeleteAiChat) {
                        response = /** @type {{ action: string }} */ (
                            /** @type {unknown} */ (window.__playwright_01.mockResponses.omnibar_confirmDeleteAiChat)
                        );
                    } else if (!window.__playwright_01) {
                        const confirmed = window.confirm(`Delete "${msg.params.title}"?`);
                        response = { action: confirmed ? 'delete' : 'none' };
                    } else {
                        response = { action: 'delete' };
                    }
                    // Track deletion so re-fetches don't return this chat
                    if (response.action === 'delete') {
                        deletedChatIds.add(msg.params.chatId);
                    }
                    return response;
                }
                case 'omnibar_getOpenTabs': {
                    const params = new URLSearchParams(window.location.search);
                    await new Promise((resolve) => setTimeout(resolve, Number(params.get('omnibar.openTabsDelay') ?? 50)));
                    if (params.get('omnibar.rejectOpenTabs') === 'true') throw new Error('Open tabs request failed');
                    if (params.get('omnibar.noOpenTabs') === 'true') {
                        return { tabs: [] };
                    }
                    const openTabsCount = parseInt(url.searchParams.get('omnibar.openTabsCount') ?? '', 10);
                    const { tabs } = getMockOpenTabs(openTabsCount >= 0 ? openTabsCount : undefined);
                    const navigatedTab = params.get('omnibar.navigatedTab');
                    return { tabs: tabs.map((tab) => (tab.tabId === navigatedTab ? { ...tab, ...navigatedPage } : tab)) };
                }
                case 'omnibar_captureScreenshot': {
                    // Simulates the user taking time to make the capture.
                    const delay = parseInt(url.searchParams.get('omnibar.screenshotDelay') ?? '', 10);
                    await new Promise((resolve) => setTimeout(resolve, delay >= 0 ? delay : window.__playwright_01 ? 0 : 600));
                    const override = window.__playwright_01?.mockResponses?.omnibar_captureScreenshot;
                    if (override) return /** @type {import('../../../types/new-tab.js').CaptureScreenshotResponse} */ (override);
                    // `omnibar.screenshotResult=error|cancel|invalid`; anything else returns a capture
                    switch (url.searchParams.get('omnibar.screenshotResult')) {
                        case 'error':
                            return { error: 'screenshotFailed' };
                        case 'cancel':
                            return {};
                        case 'invalid':
                            return { image: { data: 'bm90IGFuIGltYWdl', format: 'png', kind: 'selection' } };
                        default:
                            return {
                                image: {
                                    data: mockScreenshotBase64(),
                                    format: 'png',
                                    kind: msg.params.mode === 'dragToSelect' ? 'selection' : 'window',
                                },
                            };
                    }
                }
                case 'omnibar_inspectPdf': {
                    const params = new URLSearchParams(window.location.search);
                    const delay = Number(params.get('omnibar.pdfInspectionDelay') ?? 0);
                    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
                    const responses = JSON.parse(params.get('omnibar.pdfInspection') ?? '{}');
                    const response = responses[msg.params.data] ?? { status: 'readable', pageCount: 1 };
                    if (response === 'reject') throw new Error('Native does not support PDF inspection');
                    if (response === 'pending') return new Promise(() => {});
                    return response;
                }
                case 'omnibar_getTabContent': {
                    const params = new URLSearchParams(window.location.search);
                    const delay = Number(
                        params.get(`omnibar.tabReadDelay.${msg.params.tabId}`) ?? params.get('omnibar.tabReadDelay') ?? 150,
                    );
                    const unreadable = params.get('omnibar.unreadableTab') === msg.params.tabId;
                    const override = window.__playwright_01?.mockResponses?.omnibar_getTabContent;
                    await new Promise((resolve) => setTimeout(resolve, delay));
                    if (params.get('omnibar.oversizedTab') === msg.params.tabId) {
                        return { pageContext: null, error: 'fileTooLarge' };
                    }
                    if (override) {
                        return /** @type {import('../../../types/new-tab.js').GetTabContentResponse} */ (/** @type {unknown} */ (override));
                    }
                    const pageContext = unreadable ? null : getMockTabContent(msg.params.tabId);
                    const contentUrl = params.get('omnibar.tabContentUrl');
                    if (pageContext && contentUrl) pageContext.url = contentUrl;
                    if (pageContext && params.get('omnibar.pdfTabs')?.split(',').includes(msg.params.tabId)) {
                        const size = Number(params.get('omnibar.pdfTabBytes')) || 0;
                        const data = params.get('omnibar.pdfTabData') ?? btoa('x'.repeat(size));
                        return { pageContext: { ...pageContext, mimeType: 'application/pdf', data } };
                    }
                    return {
                        pageContext:
                            pageContext && params.get('omnibar.navigatedTab') === msg.params.tabId
                                ? { ...pageContext, ...navigatedPage, content: 'Mock content for the new page.' }
                                : pageContext,
                    };
                }
                default: {
                    throw new Error('unhandled request' + msg);
                }
            }
        },
    });
}

/** A 1024x576 PNG with small text (captures are at most 1024px), for judging legibility. */
function mockScreenshotBase64() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 576;
    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#222';
    ctx.font = '14px sans-serif';
    for (let y = 30; y < canvas.height; y += 22) {
        ctx.fillText(`Mock screenshot line ${Math.round(y / 22)} - the quick brown fox jumps over the lazy dog`, 24, y);
    }
    return canvas.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
}
