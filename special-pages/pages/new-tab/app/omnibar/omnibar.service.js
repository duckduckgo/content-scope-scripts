import { Service } from '../service.js';
import { OmnibarSuggestionsService } from './omnibar.suggestions.service.js';
import { OmnibarAiChatsService } from './omnibar.ai-chats.service.js';
import { resolveReasoningEffort } from './components/modelPick.js';
/**
 * @typedef {import("../../types/new-tab.js").OmnibarConfig} OmnibarConfig
 * @typedef {import("../../types/new-tab.js").SuggestionsData} SuggestionsData
 * @typedef {import("../../types/new-tab.js").Suggestion} Suggestion
 * @typedef {import("../../types/new-tab.js").OpenTarget} OpenTarget
 * @typedef {import("../../types/new-tab.js").AiChatsData} AiChatsData
 * @typedef {import("../../types/new-tab.js").OpenAIChatAction} OpenAIChatAction
 * @typedef {import("../../types/new-tab.js").SubmitChatAction} SubmitChatAction
 * @typedef {import("../../types/new-tab.js").GetOpenTabsResponse} GetOpenTabsResponse
 * @typedef {import("../../types/new-tab.js").PageContext} PageContext
 * @typedef {import("../../types/new-tab.js").ConfirmDeleteAIChatResponse} ConfirmDeleteAIChatResponse
 * @typedef {import("../../types/new-tab.js").PromptSuggestionSet} PromptSuggestionSet
 */

export class OmnibarService {
    /**
     * @param {import("../../src/index.js").NewTabPage} ntp - The internal data feed, expected to have a `subscribe` method.
     * @internal
     */
    constructor(ntp) {
        this.ntp = ntp;

        /** @type {Service<OmnibarConfig>} */
        this.configService = new Service({
            initial: async () => {
                const config = await ntp.messaging.request('omnibar_getConfig');
                return config;
            },
            subscribe: (cb) => ntp.messaging.subscribe('omnibar_onConfigUpdate', cb),
            persist: (data) => ntp.messaging.notify('omnibar_setConfig', data),
        });

        this.suggestionsService = new OmnibarSuggestionsService(ntp);
        this.aiChatsService = new OmnibarAiChatsService(ntp);
        this.launcherPromoShownSent = false;
    }

    name() {
        return 'OmnibarService';
    }

    /**
     * @returns {Promise<{data: null; config: OmnibarConfig}>}
     * @internal
     */
    async getInitial() {
        const config = await this.configService.fetchInitial();
        return { data: null, config };
    }

    /**
     * @internal
     */
    destroy() {
        this.configService.destroy();
    }

    /**
     * @param {(evt: {data: OmnibarConfig, source: 'manual' | 'subscription'}) => void} cb
     * @internal
     */
    onConfig(cb) {
        return this.configService.onData(cb);
    }

    /**
     * @param {OmnibarConfig['mode']} mode
     */
    setMode(mode) {
        this.configService.update((old) => {
            return {
                ...old,
                mode,
            };
        });
    }

    /**
     * @param {NonNullable<OmnibarConfig['enableAi']>} enableAi
     */
    setEnableAi(enableAi) {
        this.configService.update((old) => {
            return {
                ...old,
                enableAi,
                // Force mode to 'search' when Duck.ai is disabled to prevent getting stuck in 'ai' mode
                mode: enableAi ? old.mode : 'search',
            };
        });
    }

    /**
     * @param {NonNullable<OmnibarConfig['showCustomizePopover']>} showCustomizePopover
     */
    setShowCustomizePopover(showCustomizePopover) {
        this.configService.update((old) => {
            return {
                ...old,
                showCustomizePopover,
            };
        });
    }

    /**
     * @param {string} selectedModelId
     */
    setSelectedModelId(selectedModelId) {
        this.configService.update((old) => {
            const nextModel = (old.aiModelSections ?? []).flatMap((section) => section.items).find((model) => model.id === selectedModelId);
            return {
                ...old,
                selectedModelId,
                selectedReasoningEffort: resolveReasoningEffort(nextModel, old.selectedReasoningEffort) ?? undefined,
            };
        });
    }

    /**
     * @param {import('../../types/new-tab.js').ReasoningEffort} selectedReasoningEffort
     */
    setSelectedReasoningEffort(selectedReasoningEffort) {
        this.configService.update((old) => {
            return {
                ...old,
                selectedReasoningEffort,
            };
        });
    }

    /**
     * Calls `cb` when the user changes their default model in Duck.ai settings.
     * @param {() => void} cb
     * @returns {() => void}
     */
    onUserDefaultModelChange(cb) {
        return this.ntp.messaging.subscribe('omnibar_onUserDefaultModelChange', cb);
    }

    /**
     * Reports a model picked in one tab when native leaves the pick to the page.
     * @param {import('../../types/new-tab.js').SelectModel} params
     */
    selectModel(params) {
        this.ntp.messaging.notify('omnibar_selectModel', params);
    }

    /**
     * Reports a reasoning effort picked in one tab when native leaves the pick to the page.
     * @param {import('../../types/new-tab.js').ReasoningEffort} reasoningEffort
     */
    selectReasoningEffort(reasoningEffort) {
        this.ntp.messaging.notify('omnibar_selectReasoningEffort', { reasoningEffort });
    }

    /**
     * Get suggestions for the given search term
     * @param {string} term
     * @returns {Promise<SuggestionsData>}
     */
    getSuggestions(term) {
        return this.suggestionsService.triggerFetch(term);
    }

    /**
     * Subscribe to suggestions updates. Returns a function to unsubscribe
     * @param {(data: SuggestionsData, term: string) => void} cb
     * @returns {() => void}
     */
    onSuggestions(cb) {
        return this.suggestionsService.onData(cb);
    }

    /**
     * Open a selected suggestion
     * @param {Object} params
     * @param {Suggestion} params.suggestion
     * @param {OpenTarget} params.target
     */
    openSuggestion(params) {
        this.ntp.messaging.notify('omnibar_openSuggestion', params);
    }

    /**
     * Submit a search query
     * @param {Object} params
     * @param {string} params.term
     * @param {OpenTarget} params.target
     */
    submitSearch(params) {
        this.ntp.messaging.notify('omnibar_submitSearch', params);
    }

    /**
     * Submit a chat message to Duck.ai
     * @param {SubmitChatAction} params
     */
    submitChat(params) {
        this.ntp.messaging.notify('omnibar_submitChat', params);
    }

    /**
     * Trigger a fetch for recent AI chats, optionally filtered by query.
     * Results arrive via {@link onAiChats}.
     * @param {string} query
     */
    getAiChats(query) {
        this.aiChatsService.triggerFetch(query);
    }

    /**
     * Subscribe to AI chats updates. Returns a function to unsubscribe.
     * @param {(data: AiChatsData) => void} cb
     * @returns {() => void}
     */
    onAiChats(cb) {
        return this.aiChatsService.onData(cb);
    }

    /**
     * Open a specific AI chat
     * @param {OpenAIChatAction} params
     */
    openAiChat(params) {
        this.ntp.messaging.notify('omnibar_openAiChat', params);
    }

    /**
     * Notify native to open the full AI chats list view
     * @param {{ target: OpenTarget }} params
     */
    viewAllAiChats(params) {
        this.ntp.messaging.notify('omnibar_viewAllAIChats', params);
    }

    /**
     * Notify native to open the Customize Responses modal for the active tab.
     */
    openCustomizeResponses() {
        this.ntp.messaging.notify('omnibar_openCustomizeResponses', {});
    }

    /**
     * Notify native to open the Duck.ai Privacy Policy and Terms of Service page in a new tab.
     */
    openPrivacyTerms() {
        this.ntp.messaging.notify('omnibar_openPrivacyTerms', {});
    }

    /**
     * Notify native that the user dismissed the AI-mode usage limits drawer.
     * Native owns dismiss persistence and should push updated config.
     */
    dismissUsageLimits() {
        this.ntp.messaging.notify('omnibar_dismissUsageLimits', {});
    }

    /**
     * Notify native that the user dismissed the Create Image model-switch notice.
     * Native owns notice lifecycle and should push updated config.
     */
    dismissCreateImageModelSwitch() {
        this.ntp.messaging.notify('omnibar_dismissCreateImageModelSwitch', {});
    }

    /** Notify native the first time per page load that the launcher promo is visible. */
    launcherPromoShown() {
        if (this.launcherPromoShownSent) return;
        this.launcherPromoShownSent = true;
        this.ntp.messaging.notify('omnibar_launcherPromoShown', {});
    }

    selectLauncherPromoCta() {
        this.ntp.messaging.notify('omnibar_selectLauncherPromoCta', {});
    }

    dismissLauncherPromo() {
        this.ntp.messaging.notify('omnibar_dismissLauncherPromo', {});
    }

    /** @param {PromptSuggestionSet} set */
    contextualPromptsShown(set) {
        this.ntp.messaging.notify('omnibar_promptSuggestionsShown', { set });
    }

    /** @param {{ set: PromptSuggestionSet, id: string }} params */
    contextualPromptClicked(params) {
        this.ntp.messaging.notify('omnibar_promptSuggestionClicked', params);
    }

    /** @param {import('../../types/new-tab.js').AttachmentErrorShown} params */
    attachmentErrorShown(params) {
        this.ntp.messaging.notify('omnibar_attachmentErrorShown', params);
    }

    /** @param {'image' | 'file'} kind */
    attachmentPrivacyDisclaimerShown(kind) {
        this.ntp.messaging.notify('omnibar_attachmentPrivacyDisclaimerShown', { kind });
    }

    /** @param {'image' | 'file'} kind */
    openAttachmentPrivacyLearnMore(kind) {
        this.ntp.messaging.notify('omnibar_openAttachmentPrivacyLearnMore', { kind });
    }

    /**
     * Notify native when the updated Create Image mode changes.
     * Native owns model selection, persistence, and localized notice copy.
     * @param {boolean} active
     * @param {string} [modelId] - the model the tab was on, sent when the page keeps the pick
     */
    setImageGenerationActive(active, modelId) {
        this.ntp.messaging.notify('omnibar_setImageGenerationActive', modelId ? { active, modelId } : { active });
    }

    /**
     * Notify native that the user selected the usage-limits CTA.
     * @param {string} [modelId] - Model id when switching models; omit for non-model actions.
     */
    selectUsageLimitsCta(modelId) {
        this.ntp.messaging.notify('omnibar_selectUsageLimitsCta', modelId ? { modelId } : {});
    }

    /**
     * Notify native to apply or unapply the stored response customization.
     * @param {boolean} active
     */
    setCustomizeResponsesActive(active) {
        this.ntp.messaging.notify('omnibar_setCustomizeResponsesActive', { active });
    }

    /**
     * Ask native to present the subscription upsell (e.g. when the user taps
     * "Try for free" on a gated model or reasoning-effort option).
     * @param {'model' | 'reasoning'} source - Which picker triggered the upsell.
     */
    showSubscriptionUpsell(source) {
        this.ntp.messaging.notify('omnibar_showSubscriptionUpsell', { source });
    }

    /**
     * Ask native to present the subscription upgrade flow (e.g. when a subscriber
     * taps "Upgrade" on a model or reasoning-effort option gated behind a higher tier).
     * @param {'model' | 'reasoning'} source - Which picker triggered the upgrade.
     */
    showSubscriptionUpgrade(source) {
        this.ntp.messaging.notify('omnibar_showSubscriptionUpgrade', { source });
    }

    /**
     * Route a gated item's upsell to the correct native flow.
     * @param {'subscribe' | 'upgrade' | undefined} type
     * @param {'model' | 'reasoning'} source - Which picker triggered the upsell.
     */
    showUpsell(type, source) {
        if (type === 'upgrade') {
            this.showSubscriptionUpgrade(source);
        } else {
            this.showSubscriptionUpsell(source);
        }
    }

    /**
     * Requests the list of open tabs available for attachment.
     * @returns {Promise<GetOpenTabsResponse>}
     */
    getOpenTabs() {
        return this.ntp.messaging.request('omnibar_getOpenTabs');
    }

    /** @param {string} data */
    inspectPdf(data) {
        if (this.configService.data?.enablePdfInspection !== true) return Promise.resolve(null);
        return this.ntp.messaging.request('omnibar_inspectPdf', { data });
    }

    /**
     * Requests extracted page content and any failure reason native supplied.
     * @param {string} tabId
     * @returns {Promise<import('../../types/new-tab.js').GetTabContentResponse>}
     */
    async getTabContent(tabId) {
        const response = await this.ntp.messaging.request('omnibar_getTabContent', { tabId });
        return { pageContext: response?.pageContext ?? null, ...(response?.error && { error: response.error }) };
    }

    /**
     * Tells native to remove a history entry from the user's browsing history.
     * This is a fire-and-forget notification (no confirmation dialog needed).
     * The NTP removes the suggestion from the UI immediately before calling this.
     * @param {string} url - the URL of the history entry to remove
     */
    removeSuggestion(url) {
        this.ntp.messaging.notify('omnibar_removeSuggestion', { url });
    }

    /**
     * Asks native to show a confirmation dialog for deleting an AI chat.
     * Native shows the dialog and responds with the user's choice.
     * If the user confirms, native handles the full deletion (storage, sync, tombstones).
     * The NTP should only remove the chat from the UI after receiving { action: "delete" }.
     * @param {string} chatId - unique identifier of the chat to delete
     * @param {string} title - chat title, displayed in the native confirmation dialog
     * @returns {Promise<ConfirmDeleteAIChatResponse>} "delete" if confirmed, "none" if cancelled
     */
    confirmDeleteAiChat(chatId, title) {
        return this.ntp.messaging.request('omnibar_confirmDeleteAiChat', { chatId, title });
    }

    /**
     * Asks native to capture a screenshot. Resolves once the capture is taken, fails or is
     * cancelled, which can take arbitrarily long.
     * @param {import('../../types/new-tab.js').ScreenshotMode} mode
     * @returns {Promise<import('../../types/new-tab.js').CaptureScreenshotResponse>} `image`, `error`, or neither when cancelled
     */
    captureScreenshot(mode) {
        return this.ntp.messaging.request('omnibar_captureScreenshot', { mode });
    }
}
