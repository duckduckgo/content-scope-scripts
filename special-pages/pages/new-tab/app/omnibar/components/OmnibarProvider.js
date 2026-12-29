import { createContext, h } from 'preact';
import { useCallback, useContext, useEffect, useReducer, useRef, useState } from 'preact/hooks';
import { useMessaging } from '../../types.js';
import { reducer, useInitialDataAndConfig, useConfigSubscription } from '../../service.hooks.js';
import { OmnibarService } from '../omnibar.service.js';

/**
 * @typedef {import('../../../types/new-tab.js').OmnibarConfig} OmnibarConfig
 * @typedef {import('../../../types/new-tab.js').SuggestionsData} SuggestionsData
 * @typedef {import('../../../types/new-tab.js').Suggestion} Suggestion
 * @typedef {import('../../../types/new-tab.js').OpenTarget} OpenTarget
 * @typedef {import('../../../types/new-tab.js').AiChatsData} AiChatsData
 * @typedef {import('../../../types/new-tab.js').OpenAIChatAction} OpenAIChatAction
 * @typedef {import('../../../types/new-tab.js').SubmitChatAction} SubmitChatAction
 * @typedef {import('../../../types/new-tab.js').GetOpenTabsResponse} GetOpenTabsResponse
 * @typedef {import('../../../types/new-tab.js').PageContext} PageContext
 * @typedef {import('../../../types/new-tab.js').PromptSuggestionSet} PromptSuggestionSet
 * @typedef {import('../../service.hooks.js').State<null, OmnibarConfig>} State
 */

/**
 * These are the values exposed to consumers.
 */
export const OmnibarContext = createContext({
    /** @type {State} */
    state: { status: 'idle', data: null, config: null },
    /** @type {(mode: OmnibarConfig['mode']) => void} */
    setMode: () => {
        throw new Error('must implement');
    },
    /** @type {(enableAi: NonNullable<OmnibarConfig['enableAi']>) => void} */
    setEnableAi: () => {
        throw new Error('must implement');
    },
    /** @type {(showCustomizePopover: NonNullable<OmnibarConfig['showCustomizePopover']>) => void} */
    setShowCustomizePopover: () => {
        throw new Error('must implement');
    },
    /** @type {(term: string) => Promise<SuggestionsData>} */
    getSuggestions: () => {
        throw new Error('must implement');
    },
    /** @type {(cb: (data: SuggestionsData, term: string) => void) => (() => void)} */
    onSuggestions: () => {
        throw new Error('must implement');
    },
    /** @type {(params: {suggestion: Suggestion, target: OpenTarget}) => void} */
    openSuggestion: () => {
        throw new Error('must implement');
    },
    /** @type {(params: {term: string, target: OpenTarget}) => void} */
    submitSearch: () => {
        throw new Error('must implement');
    },
    /** @type {(id: string) => void} */
    setSelectedModelId: () => {
        throw new Error('must implement');
    },
    /** @type {(effort: import('../../../types/new-tab.js').ReasoningEffort) => void} */
    setSelectedReasoningEffort: () => {
        throw new Error('must implement');
    },
    /** @type {(params: import('../../../types/new-tab.js').SelectModel) => void} */
    selectModel: () => {
        throw new Error('must implement');
    },
    /** @type {(effort: import('../../../types/new-tab.js').ReasoningEffort) => void} */
    selectReasoningEffort: () => {
        throw new Error('must implement');
    },
    /** @type {(params: SubmitChatAction) => void} */
    submitChat: () => {
        throw new Error('must implement');
    },
    /** @type {(query: string) => void} */
    getAiChats: () => {
        throw new Error('must implement');
    },
    /** @type {(cb: (data: AiChatsData) => void) => (() => void)} */
    onAiChats: () => {
        throw new Error('must implement');
    },
    /** @type {(params: OpenAIChatAction) => void} */
    openAiChat: () => {
        throw new Error('must implement');
    },
    /** @type {(params: {target: OpenTarget}) => void} */
    viewAllAiChats: () => {
        throw new Error('must implement');
    },
    /** @type {() => void} */
    openCustomizeResponses: () => {
        throw new Error('must implement');
    },
    /** @type {() => void} */
    openPrivacyTerms: () => {
        throw new Error('must implement');
    },
    /** @type {() => void} */
    dismissUsageLimits: () => {
        throw new Error('must implement');
    },
    /** @type {() => void} */
    dismissCreateImageModelSwitch: () => {
        throw new Error('must implement');
    },
    /** @type {(active: boolean, modelId?: string) => void} */
    setImageGenerationActive: () => {
        throw new Error('must implement');
    },
    /**
     * The omnibar remounts per tab, so the selected tool lives here to persist across tab switches.
     * @type {import('./chat-tools/tools-menu/ToolsMenu').ToolId | null}
     */
    activeTool: null,
    /**
     * What native last heard when Create Image was turned on, `null` once it's off. Survives tab switches.
     * @type {{ current: { modelId?: string } | null }}
     */
    announcedImageGeneration: { current: null },
    /** @type {(tool: import('./chat-tools/tools-menu/ToolsMenu').ToolId | null) => void} */
    setActiveTool: () => {
        throw new Error('must implement');
    },
    /** @type {(kind: 'image' | 'file') => void} */
    attachmentPrivacyDisclaimerShown: () => {
        throw new Error('must implement');
    },
    /** @type {(kind: 'image' | 'file') => void} */
    openAttachmentPrivacyLearnMore: () => {
        throw new Error('must implement');
    },
    /** @type {(modelId?: string) => void} */
    selectUsageLimitsCta: () => {
        throw new Error('must implement');
    },
    /** @type {() => void} */
    launcherPromoShown: () => {
        throw new Error('must implement');
    },
    /** @type {() => void} */
    selectLauncherPromoCta: () => {
        throw new Error('must implement');
    },
    /** @type {() => void} */
    dismissLauncherPromo: () => {
        throw new Error('must implement');
    },
    /** @type {(set: PromptSuggestionSet) => void} */
    contextualPromptsShown: () => {
        throw new Error('must implement');
    },
    /** @type {(params: { set: PromptSuggestionSet, id: string }) => void} */
    contextualPromptClicked: () => {
        throw new Error('must implement');
    },
    /** @type {(active: boolean) => void} */
    setCustomizeResponsesActive: () => {
        throw new Error('must implement');
    },
    /** @type {(type: 'subscribe' | 'upgrade' | undefined, source: 'model' | 'reasoning') => void} */
    showUpsell: () => {
        throw new Error('must implement');
    },
    /** @type {() => Promise<GetOpenTabsResponse>} */
    getOpenTabs: () => {
        throw new Error('must implement');
    },
    /** @type {(tabId: string) => Promise<import('../../../types/new-tab.js').GetTabContentResponse>} */
    getTabContent: () => {
        throw new Error('must implement');
    },
    /** @type {(chatId: string, title: string) => Promise<import('../../../types/new-tab.js').ConfirmDeleteAIChatResponse>} */
    confirmDeleteAiChat: () => {
        throw new Error('must implement');
    },
    /** @type {(url: string) => void} */
    removeSuggestion: () => {
        throw new Error('must implement');
    },
    /** @type {(mode: import('../../../types/new-tab.js').ScreenshotMode) => Promise<import('../../../types/new-tab.js').CaptureScreenshotResponse>} */
    captureScreenshot: () => {
        throw new Error('must implement');
    },
});

export const OmnibarServiceContext = createContext(/** @type {OmnibarService|null} */ (null));

/**
 * A data provider that will use `OmnibarService` to fetch initial config only
 *
 * @param {Object} props
 * @param {import("preact").ComponentChild} props.children
 */
export function OmnibarProvider(props) {
    const initial = /** @type {State} */ ({
        status: 'idle',
        data: null,
        config: null,
    });

    const [state, dispatch] = useReducer(reducer, initial);

    // create an instance of `OmnibarService` for the lifespan of this component.
    const service = useService();

    // get initial data and config (data will be null)
    useInitialDataAndConfig({ dispatch, service });

    // subscribe to config updates
    useConfigSubscription({ dispatch, service });

    /** @type {(mode: OmnibarConfig['mode']) => void} */
    const setMode = useCallback(
        (mode) => {
            service.current?.setMode(mode);
        },
        [service],
    );

    /** @type {(enableAi: NonNullable<OmnibarConfig['enableAi']>) => void} */
    const setEnableAi = useCallback(
        (enableAi) => {
            service.current?.setEnableAi(enableAi);
        },
        [service],
    );

    /** @type {(showCustomizePopover: NonNullable<OmnibarConfig['showCustomizePopover']>) => void} */
    const setShowCustomizePopover = useCallback(
        (showCustomizePopover) => {
            service.current?.setShowCustomizePopover(showCustomizePopover);
        },
        [service],
    );

    /** @type {(id: string) => void} */
    const setSelectedModelId = useCallback(
        (id) => {
            service.current?.setSelectedModelId(id);
        },
        [service],
    );

    /** @type {(effort: import('../../../types/new-tab.js').ReasoningEffort) => void} */
    const setSelectedReasoningEffort = useCallback(
        (effort) => {
            service.current?.setSelectedReasoningEffort(effort);
        },
        [service],
    );

    /** @type {(term: string) => Promise<SuggestionsData>} */
    const getSuggestions = useCallback(
        (term) => {
            if (!service.current) throw new Error('Service not available');
            return service.current.getSuggestions(term);
        },
        [service],
    );

    /** @type {(cb: (data: SuggestionsData, term: string) => void) => (() => void)} */
    const onSuggestions = useCallback(
        (cb) => {
            if (!service.current) throw new Error('Service not available');
            return service.current.onSuggestions(cb);
        },
        [service],
    );

    /** @type {(params: {suggestion: Suggestion, target: OpenTarget}) => void} */
    const openSuggestion = useCallback(
        (params) => {
            service.current?.openSuggestion(params);
        },
        [service],
    );

    /** @type {(params: {term: string, target: OpenTarget}) => void} */
    const submitSearch = useCallback(
        (params) => {
            service.current?.submitSearch(params);
        },
        [service],
    );

    /** @type {(params: import('../../../types/new-tab.js').SelectModel) => void} */
    const selectModel = useCallback(
        (params) => {
            service.current?.selectModel(params);
        },
        [service],
    );

    /** @type {(effort: import('../../../types/new-tab.js').ReasoningEffort) => void} */
    const selectReasoningEffort = useCallback(
        (effort) => {
            service.current?.selectReasoningEffort(effort);
        },
        [service],
    );

    /** @type {(params: SubmitChatAction) => void} */
    const submitChat = useCallback(
        (params) => {
            service.current?.submitChat(params);
        },
        [service],
    );

    /** @type {(query: string) => void} */
    const getAiChats = useCallback(
        (query) => {
            if (!service.current) throw new Error('Service not available');
            return service.current?.getAiChats(query);
        },
        [service],
    );

    /** @type {(cb: (data: AiChatsData) => void) => (() => void)} */
    const onAiChats = useCallback(
        (cb) => {
            if (!service.current) throw new Error('Service not available');
            return service.current.onAiChats(cb);
        },
        [service],
    );

    /** @type {(params: OpenAIChatAction) => void} */
    const openAiChat = useCallback(
        (params) => {
            service.current?.openAiChat(params);
        },
        [service],
    );

    /** @type {(params: {target: OpenTarget}) => void} */
    const viewAllAiChats = useCallback(
        (params) => {
            service.current?.viewAllAiChats(params);
        },
        [service],
    );

    /** @type {() => void} */
    const openCustomizeResponses = useCallback(() => {
        service.current?.openCustomizeResponses();
    }, [service]);

    /** @type {() => void} */
    const openPrivacyTerms = useCallback(() => {
        service.current?.openPrivacyTerms();
    }, [service]);

    /** @type {() => void} */
    const dismissUsageLimits = useCallback(() => {
        service.current?.dismissUsageLimits();
    }, [service]);

    /** @type {() => void} */
    const dismissCreateImageModelSwitch = useCallback(() => {
        service.current?.dismissCreateImageModelSwitch();
    }, [service]);

    const [activeTool, setActiveTool] = useState(/** @type {import('./chat-tools/tools-menu/ToolsMenu').ToolId | null} */ (null));

    const announcedImageGeneration = useRef(/** @type {{ modelId?: string } | null} */ (null));

    /** @type {(active: boolean, modelId?: string) => void} */
    const setImageGenerationActive = useCallback(
        (active, modelId) => {
            service.current?.setImageGenerationActive(active, modelId);
        },
        [service],
    );

    /** @type {(kind: 'image' | 'file') => void} */
    const attachmentPrivacyDisclaimerShown = useCallback(
        (kind) => {
            service.current?.attachmentPrivacyDisclaimerShown(kind);
        },
        [service],
    );

    /** @type {(kind: 'image' | 'file') => void} */
    const openAttachmentPrivacyLearnMore = useCallback(
        (kind) => {
            service.current?.openAttachmentPrivacyLearnMore(kind);
        },
        [service],
    );

    /** @type {(modelId?: string) => void} */
    const selectUsageLimitsCta = useCallback(
        (modelId) => {
            service.current?.selectUsageLimitsCta(modelId);
        },
        [service],
    );

    /** @type {() => void} */
    const launcherPromoShown = useCallback(() => {
        service.current?.launcherPromoShown();
    }, [service]);

    /** @type {() => void} */
    const selectLauncherPromoCta = useCallback(() => {
        service.current?.selectLauncherPromoCta();
    }, [service]);

    /** @type {() => void} */
    const dismissLauncherPromo = useCallback(() => {
        service.current?.dismissLauncherPromo();
    }, [service]);

    /** @type {(set: PromptSuggestionSet) => void} */
    const contextualPromptsShown = useCallback(
        (set) => {
            service.current?.contextualPromptsShown(set);
        },
        [service],
    );

    /** @type {(params: { set: PromptSuggestionSet, id: string }) => void} */
    const contextualPromptClicked = useCallback(
        (params) => {
            service.current?.contextualPromptClicked(params);
        },
        [service],
    );

    /** @type {(active: boolean) => void} */
    const setCustomizeResponsesActive = useCallback(
        (active) => {
            service.current?.setCustomizeResponsesActive(active);
        },
        [service],
    );

    /** @type {(type: 'subscribe' | 'upgrade' | undefined, source: 'model' | 'reasoning') => void} */
    const showUpsell = useCallback(
        (type, source) => {
            service.current?.showUpsell(type, source);
        },
        [service],
    );

    /** @type {() => Promise<GetOpenTabsResponse>} */
    const getOpenTabs = useCallback(() => {
        if (!service.current) throw new Error('Service not available');
        return service.current.getOpenTabs();
    }, [service]);

    /** @type {(tabId: string) => Promise<import('../../../types/new-tab.js').GetTabContentResponse>} */
    const getTabContent = useCallback(
        (tabId) => {
            if (!service.current) throw new Error('Service not available');
            return service.current.getTabContent(tabId);
        },
        [service],
    );

    /**
     * Asks native to show a confirmation dialog for deleting an AI chat.
     * Returns the user's choice so the caller can decide whether to remove the chat from the UI.
     * @type {(chatId: string, title: string) => Promise<import('../../../types/new-tab.js').ConfirmDeleteAIChatResponse>}
     */
    const confirmDeleteAiChat = useCallback(
        (chatId, title) => {
            if (!service.current) throw new Error('Service not available');
            return service.current.confirmDeleteAiChat(chatId, title);
        },
        [service],
    );

    /**
     * Tells native to remove a history entry from browsing history (fire-and-forget).
     * @type {(url: string) => void}
     */
    const removeSuggestion = useCallback(
        (url) => {
            service.current?.removeSuggestion(url);
        },
        [service],
    );

    /**
     * Asks native to capture a screenshot; resolves when the user finishes or cancels.
     * @type {(mode: import('../../../types/new-tab.js').ScreenshotMode) => Promise<import('../../../types/new-tab.js').CaptureScreenshotResponse>}
     */
    const captureScreenshot = useCallback(
        (mode) => {
            if (!service.current) throw new Error('Service not available');
            return service.current.captureScreenshot(mode);
        },
        [service],
    );

    return (
        <OmnibarContext.Provider
            value={{
                state,
                setMode,
                setEnableAi,
                setShowCustomizePopover,
                setSelectedModelId,
                setSelectedReasoningEffort,
                selectModel,
                selectReasoningEffort,
                getSuggestions,
                onSuggestions,
                openSuggestion,
                submitSearch,
                submitChat,
                getAiChats,
                onAiChats,
                openAiChat,
                viewAllAiChats,
                openCustomizeResponses,
                openPrivacyTerms,
                dismissUsageLimits,
                dismissCreateImageModelSwitch,
                setImageGenerationActive,
                activeTool,
                announcedImageGeneration,
                setActiveTool,
                attachmentPrivacyDisclaimerShown,
                openAttachmentPrivacyLearnMore,
                selectUsageLimitsCta,
                launcherPromoShown,
                selectLauncherPromoCta,
                dismissLauncherPromo,
                contextualPromptsShown,
                contextualPromptClicked,
                setCustomizeResponsesActive,
                showUpsell,
                getOpenTabs,
                getTabContent,
                confirmDeleteAiChat,
                removeSuggestion,
                captureScreenshot,
            }}
        >
            <OmnibarServiceContext.Provider value={service.current}>{props.children}</OmnibarServiceContext.Provider>
        </OmnibarContext.Provider>
    );
}

/**
 * @return {import("preact").RefObject<OmnibarService | null>}
 */
function useService() {
    const service = useRef(/** @type {OmnibarService|null} */ (null));
    const ntp = useMessaging();
    useEffect(() => {
        const omnibar = new OmnibarService(ntp);
        service.current = omnibar;
        return () => {
            omnibar.destroy();
        };
    }, [ntp]);
    return service;
}

export function useOmnibarService() {
    return useContext(OmnibarServiceContext);
}
