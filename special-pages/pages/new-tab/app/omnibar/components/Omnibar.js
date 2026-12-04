import { Fragment, h } from 'preact';
import { useCallback, useContext, useEffect, useRef, useState } from 'preact/hooks';
import cn from 'classnames';
import { ArrowRightIcon, LogoStacked, VoiceIcon } from '../../components/Icons';
import { eventToTarget } from '../../../../../shared/handlers';
import { usePlatformName, useNewTabPageRebranding } from '../../settings.provider';
import { useTypedTranslationWith } from '../../types';
import { AiChatForm } from './AiChatForm';
import aiChatFormStyles from './AiChatForm.module.css';
import styles from './Omnibar.module.css';
import { OmnibarContext } from './OmnibarProvider';
import { ResizingContainer } from './ResizingContainer';
import { SearchForm } from './SearchForm';
import { SearchFormProvider } from './SearchFormProvider';
import { SuggestionsList } from './SuggestionsList';
import { AiChatsList } from './AiChatsList';
import { AiChatsProvider, useAiChatsContext } from './AiChatsProvider';
import { TabSwitcher } from './TabSwitcher';
import { PromptSuggestionOrigins, useQueryWithLocalPersistence } from './PersistentOmnibarValuesProvider.js';
import { Popover } from '../../components/Popover';
import { useDrawerControls, useDrawerEventListeners } from '../../components/Drawer';
import { Trans } from '../../../../../shared/components/TranslationsProvider.js';
import { ImageAttachmentContent } from './chat-tools/image-attachment/ImageAttachmentTool';
import { usePastedAttachments } from './chat-tools/image-attachment/usePastedAttachments';
import { useScreenshotCapture } from './chat-tools/image-attachment/useScreenshotCapture';
import { AttachmentChips } from './chat-tools/attachments/AttachmentChips';
import { AttachmentsProvider, useAttachmentsContext } from './chat-tools/attachments/AttachmentsProvider';
import { promptCharacterLimit, promptLength, resolvePastedTextLimits } from './chat-tools/text-pasted/textPasted.js';
import { useDroppedAttachments } from './chat-tools/attachments/useDroppedAttachments';
import { ModelSelectorTool } from './chat-tools/model-selector/ModelSelectorTool';
import { ReasoningPickerTool } from './chat-tools/reasoning-picker/ReasoningPickerTool';
import { ToolsMenu } from './chat-tools/tools-menu/ToolsMenu';
import { useToolsMenu } from './chat-tools/tools-menu/useToolsMenu';
import { useActiveTools } from './chat-tools/useActiveTools';
import { useSelectedModel } from './useSelectedModel';
import { useSelectedReasoningEffort } from './useSelectedReasoningEffort';
import { useModelPick } from './TabModelPick.js';
import { resolveReasoningEffort } from './modelPick.js';
import { useAnnounceImageGenerationForShownTab, useSetImageGenerationActive } from './useImageGenerationAnnouncement.js';
import { AttachMenu } from './chat-tools/tab-attachment/AttachMenu';
import { MentionPicker } from './chat-tools/tab-attachment/MentionPicker';
import { OpenTabsProvider } from './chat-tools/tab-attachment/OpenTabsProvider';
import { useMentionPicker } from './chat-tools/tab-attachment/useMentionPicker';
import { useTabAttachments } from './chat-tools/tab-attachment/useTabAttachments';
import { NoticeDrawer } from './NoticeDrawer';
import { TERMS_DISCLAIMER_ID, useTermsButtonLabel } from './useTermsDisclaimerNotice';
import { useKeyboardFocusWithin } from './useKeyboardFocusWithin.js';
import { SuggestedPrompts } from './suggested-prompts/SuggestedPrompts.js';
import { fitToOneLine } from '../utils.js';
import { PromptSuggestions } from './prompt-suggestions/PromptSuggestions.js';
import { promptSuggestionSet } from './prompt-suggestions/promptSuggestionSet.js';
import { useChipRowReservedHeight } from './useReservedHeight.js';

/**
 * @typedef {typeof import('../strings.json')} Strings
 * @typedef {import('../../../types/new-tab.js').OmnibarConfig} OmnibarConfig
 * @typedef {import('../../../types/new-tab.js').Suggestion} Suggestion
 * @typedef {import('../../../types/new-tab.js').OpenTarget} OpenTarget
 * @typedef {import('../../../types/new-tab.js').SubmitChatAction} SubmitChatAction
 * @typedef {import('../../../types/new-tab.js').PromptSuggestion} PromptSuggestion
 */

/** Long enough to swallow a double-click on a suggested prompt. */
const SUGGESTED_PROMPT_REPEAT_GUARD_MS = 1000;

/**
 * Whether a focus change landed on another element inside `ref`, rather than leaving its subtree.
 * @param {{ current: HTMLElement | null }} ref
 * @param {FocusEvent} event
 */
function focusStaysWithin(ref, event) {
    const next = event.relatedTarget;
    return next instanceof Node && (ref.current?.contains(next) ?? false);
}

/**
 * Whether focus landed on the prompt textarea, not the one in the pasted-text dialog (which renders inside the form).
 * @param {EventTarget | null} target
 */
function isComposerTextarea(target) {
    return target instanceof HTMLTextAreaElement && !target.closest('[data-text-pasted-modal]');
}

/**
 * @param {object} props
 * @param {OmnibarConfig['mode']} props.mode
 * @param {(mode: OmnibarConfig['mode']) => void} props.setMode
 * @param {boolean} props.enableAi
 * @param {boolean} props.enableRecentAiChats
 * @param {boolean} props.showViewAllAiChats
 * @param {boolean} props.showCustomizePopover
 * @param {boolean} [props.enableVoiceChatAccess]
 * @param {boolean} [props.enableAskAiSuggestion]
 * @param {boolean} [props.enableAttachTabs]
 * @param {boolean} [props.showSuggestedPrompts]
 * @param {string|null|undefined} props.tabId
 */
export function Omnibar({
    mode,
    setMode,
    enableAi,
    enableRecentAiChats,
    showViewAllAiChats = false,
    showCustomizePopover,
    enableVoiceChatAccess = false,
    enableAskAiSuggestion = true,
    enableAttachTabs = false,
    showSuggestedPrompts = false,
    tabId,
}) {
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));
    const spacerRef = useRef(/** @type {HTMLDivElement|null} */ (null));
    const suggestedPromptsRef = useRef(/** @type {HTMLDivElement|null} */ (null));
    const lastSameTabSuggestedPromptAt = useRef(0);
    const launcherPromoVisibleRef = useRef(false);
    const [usageLimitsRevealed, setUsageLimitsRevealed] = useState(false);
    const [promptSuggestionsShown, setPromptSuggestionsShown] = useState(false);
    const [noticeReservedHeight, setNoticeReservedHeight] = useState(0);
    const [promptSuggestionsReservedHeight, setPromptSuggestionsReservedHeight] = useState(0);

    const [query, setQuery] = useQueryWithLocalPersistence(tabId);
    /** The chip whose text is in the draft; it stays the origin through edits until the draft is cleared. */
    const [promptSuggestionOrigin, setPromptSuggestionOrigin] = PromptSuggestionOrigins.useStateWithLocalPersistence(tabId);
    /** Text of the hovered or focused suggested prompt, previewed in the composer while it's empty. */
    const [promptPlaceholder, setPromptPlaceholder] = useState(/** @type {string|null} */ (null));
    const [resetKey, setResetKey] = useState(0);
    const [autoFocus, setAutoFocus] = useState(false);
    /*
     * Lifted here (rather than into SearchForm/AiChatForm individually) for two reasons:
     * 1. .popup wraps whichever form is mounted, so both the search input and the Duck.ai
     *    textarea get the keyboard-only focus ring for free via the existing generic
     *    `input:focus, textarea:focus` selectors in Omnibar.module.css — no per-form wiring.
     * 2. This div remounts on every resetKey bump (search submit, suggestion open, chat
     *    submit) and on every mode switch; instantiating the hook up here, in Omnibar's own
     *    render (which doesn't remount), keeps its document listeners attached once instead
     *    of tearing them down and re-adding them on every submit.
     * `enabled: rebrand` skips listeners on legacy NTP (pill-ring CSS is rebrand-only).
     */
    const rebrand = useNewTabPageRebranding();
    const { keyboardFocusWithinProps } = useKeyboardFocusWithin({ enabled: rebrand });
    const { openSuggestion, submitSearch, submitChat, setShowCustomizePopover } = useContext(OmnibarContext);
    const { hasOwnPick, reasoningEffort } = useModelPick();
    const { pickedModel } = useSelectedModel();
    useAnnounceImageGenerationForShownTab();
    const { open: openCustomizer } = useDrawerControls();
    useDrawerEventListeners(
        {
            onOpen: () => setShowCustomizePopover(false),
            onToggle: () => setShowCustomizePopover(false),
        },
        [setShowCustomizePopover],
    );

    const resetForm = () => {
        setQuery('');
        setResetKey((prev) => prev + 1);
    };

    const handleCloseCustomizePopover = useCallback(() => {
        setShowCustomizePopover(false);
    }, [setShowCustomizePopover]);

    /** @type {(params: {suggestion: Suggestion, target: OpenTarget}) => void} */
    const handleOpenSuggestion = (params) => {
        openSuggestion(params);
        resetForm();
    };

    /** @type {(params: {term: string, target: OpenTarget}) => void} */
    const handleSubmitSearch = (params) => {
        submitSearch(params);
        resetForm();
    };

    /**
     * Moving focus from the composer into the chips keeps focus-revealed notices open. Hiding them would drop the room
     * they reserve and shift the chips mid-click.
     * @param {FocusEvent} event
     */
    const hideNoticesOnFocusLeave = (event) => {
        if (focusStaysWithin(spacerRef, event) || focusStaysWithin(suggestedPromptsRef, event)) return;
        setUsageLimitsRevealed(false);
    };

    /**
     * A plain chat sent without a model (e.g. Ask Duck.ai from search) still carries the tab's own pick, if it has one.
     * @type {(params: SubmitChatAction) => SubmitChatAction}
     */
    const withTabModelPick = (params) => {
        if (!hasOwnPick || !pickedModel || params.modelId || params.mode) return params;
        const effort = resolveReasoningEffort(pickedModel, reasoningEffort);
        return { ...params, modelId: pickedModel.id, ...(effort && { reasoningEffort: effort }) };
    };

    /** @type {(params: SubmitChatAction) => void} */
    const submitChatOnTab = (params) => {
        const action = withTabModelPick(params);
        submitChat(launcherPromoVisibleRef.current ? { ...action, launcherPromoVisible: true } : action);
    };

    /** @type {(params: SubmitChatAction) => void} */
    const handleSubmitChat = (params) => {
        // Both modes send the shared draft, so either route carries the chip it came from.
        const fromDraft = promptSuggestionOrigin && params.chat === query;
        submitChatOnTab(fromDraft ? { ...params, promptSuggestion: promptSuggestionOrigin } : params);
        setPromptSuggestionOrigin(null);
        resetForm();
    };

    useEffect(() => {
        if (query === '') setPromptSuggestionOrigin(null);
    }, [query, setPromptSuggestionOrigin]);

    /**
     * A suggested prompt sends its own text, not the composer's, so the draft, attachments and tool stay as they were.
     * With no form reset to disable it, a double-click would send twice, so a repeat same-tab send is dropped briefly.
     * New-tab opens stay repeatable.
     * @type {(params: SubmitChatAction) => void}
     */
    const handleSubmitSuggestedPrompt = (params) => {
        if (params.target === 'same-tab') {
            const now = Date.now();
            if (now - lastSameTabSuggestedPromptAt.current < SUGGESTED_PROMPT_REPEAT_GUARD_MS) return;
            lastSameTabSuggestedPromptAt.current = now;
        }
        submitChatOnTab(params);
    };

    /** @type {(mode: OmnibarConfig['mode']) => void} */
    const handleChangeMode = (nextMode) => {
        setAutoFocus(true);
        setMode(nextMode);
    };

    return (
        <div key={resetKey} class={styles.root} data-mode={mode}>
            <LogoStacked class={styles.logo} aria-label={t('omnibar_logoAlt')} />
            {enableAi && (
                <div class={styles.tabSwitcherContainer}>
                    <TabSwitcher mode={mode} onChange={handleChangeMode} />
                    {showCustomizePopover && (
                        <Popover
                            className={styles.popover}
                            title={t('omnibar_customizePopoverTitle')}
                            showNewBadge
                            onClose={handleCloseCustomizePopover}
                        >
                            <Trans
                                str={t('omnibar_customizePopoverDescription')}
                                values={{
                                    button: {
                                        click: () => openCustomizer(),
                                    },
                                }}
                            />
                        </Popover>
                    )}
                </div>
            )}
            <SearchFormProvider term={query} setTerm={setQuery} enableAi={enableAi} enableAskAiSuggestion={enableAskAiSuggestion}>
                <AttachmentsProvider tabId={tabId}>
                    <AiChatsProvider
                        query={query}
                        autoFocus={autoFocus}
                        enableRecentAiChats={enableRecentAiChats}
                        showViewAllAiChats={showViewAllAiChats}
                    >
                        <div
                            ref={spacerRef}
                            // Ease the room open with the drawer revealed on focus; notices open at load take it instantly.
                            class={cn(styles.spacer, usageLimitsRevealed && styles.spacerReserveTransition)}
                            // The chips overflow the spacer; with the suggested-prompt tabs below, push those down instead of covering them.
                            style={{ marginBottom: noticeReservedHeight + (showSuggestedPrompts ? promptSuggestionsReservedHeight : 0) }}
                            onFocusCapture={(event) => {
                                // Toolbar/drawer focus must not reveal the drawer — only the composer itself.
                                if (!isComposerTextarea(event.target)) return;
                                setUsageLimitsRevealed(true);
                            }}
                            onBlurCapture={hideNoticesOnFocusLeave}
                        >
                            <div class={styles.popup} {...keyboardFocusWithinProps}>
                                {mode === 'search' ? (
                                    <>
                                        <ResizingContainer className={styles.field}>
                                            <SearchForm
                                                autoFocus={autoFocus}
                                                onOpenSuggestion={handleOpenSuggestion}
                                                onSubmit={handleSubmitSearch}
                                                onSubmitChat={handleSubmitChat}
                                            />
                                        </ResizingContainer>
                                        <SuggestionsList onOpenSuggestion={handleOpenSuggestion} onSubmitChat={handleSubmitChat} />
                                    </>
                                ) : (
                                    <OpenTabsProvider tabId={tabId} enabled={enableAttachTabs}>
                                        <AiChatContent
                                            query={query}
                                            promptPlaceholder={promptPlaceholder}
                                            autoFocus={autoFocus}
                                            enableRecentAiChats={enableRecentAiChats}
                                            enableVoiceChatAccess={enableVoiceChatAccess}
                                            enableAttachTabs={enableAttachTabs}
                                            tabId={tabId}
                                            onChange={setQuery}
                                            onSubmit={handleSubmitChat}
                                            omnibarRef={spacerRef}
                                            onPromptSuggestionsShownChange={setPromptSuggestionsShown}
                                            onPromptSuggestionSelect={setPromptSuggestionOrigin}
                                            onPromptSuggestionsReservedHeightChange={setPromptSuggestionsReservedHeight}
                                        />
                                    </OpenTabsProvider>
                                )}
                            </div>
                            {mode === 'ai' && (
                                <NoticeDrawer
                                    revealed={usageLimitsRevealed}
                                    onReservedHeightChange={setNoticeReservedHeight}
                                    // The chips sit right below the drawer, so push them down instead of covering them.
                                    reserveSpace={showSuggestedPrompts}
                                    launcherPromoVisibleRef={launcherPromoVisibleRef}
                                />
                            )}
                        </div>
                        {/* `autoFocus` is only set by a mode switch, so the chips don't animate on page load. */}
                        {mode === 'ai' && showSuggestedPrompts && (
                            <SuggestedPrompts
                                onSubmit={handleSubmitSuggestedPrompt}
                                onPreview={setPromptPlaceholder}
                                animateIn={autoFocus}
                                enableVoiceChatAccess={enableVoiceChatAccess}
                                containerRef={suggestedPromptsRef}
                                onBlurCapture={hideNoticesOnFocusLeave}
                                promptSuggestionsShown={promptSuggestionsShown}
                            />
                        )}
                    </AiChatsProvider>
                </AttachmentsProvider>
            </SearchFormProvider>
        </div>
    );
}

/**
 * @param {object} props
 * @param {string} props.query
 * @param {string|null} [props.promptPlaceholder] - Replaces the placeholder, cut to one line.
 * @param {boolean} [props.autoFocus]
 * @param {boolean} props.enableRecentAiChats
 * @param {boolean} [props.enableVoiceChatAccess]
 * @param {boolean} [props.enableAttachTabs]
 * @param {string|null|undefined} [props.tabId]
 * @param {(query: string) => void} props.onChange
 * @param {(params: SubmitChatAction) => void} props.onSubmit
 * @param {{ current: HTMLElement | null }} props.omnibarRef - Focus staying inside this subtree keeps the chats list open.
 * @param {(shown: boolean) => void} [props.onPromptSuggestionsShownChange]
 * @param {(height: number) => void} props.onPromptSuggestionsReservedHeightChange - Room the chip row needs below the omnibar.
 * @param {(origin: { set: import('../../../types/new-tab.js').PromptSuggestionSet, id: string }) => void} props.onPromptSuggestionSelect
 */
function AiChatContent({
    query,
    promptPlaceholder = null,
    autoFocus,
    enableRecentAiChats,
    enableVoiceChatAccess = false,
    enableAttachTabs = false,
    tabId,
    onChange,
    onSubmit,
    omnibarRef,
    onPromptSuggestionsShownChange,
    onPromptSuggestionsReservedHeightChange,
    onPromptSuggestionSelect,
}) {
    const { t } = useTypedTranslationWith(/** @type {Strings} */ ({}));
    const platformName = usePlatformName();
    const { showChats, hideChats, deletionInProgress } = useAiChatsContext();
    const { state, promptSuggestionsShown, promptSuggestionClicked } = useContext(OmnibarContext);
    const setImageGenerationActive = useSetImageGenerationActive();
    const attachmentLimits = state.config?.attachmentLimits;
    const blocksPrompt = state.config?.usageLimits?.blocksPrompt === true;
    const requiresAiTermsAcceptance = state.config?.requiresAiTermsAcceptance === true;
    const updatedCreateImageEnabled = state.config?.enableUpdatedCreateImage === true;
    const { selectedModel } = useSelectedModel();
    const { selectedEffort } = useSelectedReasoningEffort();
    const { activeTool, availableTools, imageGenerationActive, webSearchActive, setActiveTool } = useActiveTools();

    const containerRef = useRef(/** @type {HTMLDivElement|null} */ (null));
    const hasVisibleImagesRef = useRef(false);
    const submittingRef = useRef(false);
    const [imageWarning, setImageWarning] = useState(false);
    const [promptCollapsed, setPromptCollapsed] = useState(!autoFocus);
    const { imageState, fileState, textPastedState } = useAttachmentsContext();

    const hasAttachedImages = imageState.attachedImages.length > 0;
    const imageGenerationPlaceholder = hasAttachedImages
        ? t('omnibar_imageGenerationWithAttachmentPlaceholder')
        : t('omnibar_imageGenerationPlaceholder');
    const selectedModelSupportsImages = selectedModel?.supportsImageUpload ?? false;
    const canAttachImages = selectedModelSupportsImages || imageGenerationActive;

    const canAttachFiles = !imageGenerationActive && (selectedModel?.supportedFileTypes?.length ?? 0) > 0;

    const canAttachTabs = enableAttachTabs && !imageGenerationActive;
    const pastedTextEnabled = state.config?.enablePastedText === true;
    const canAttachText = pastedTextEnabled && !imageGenerationActive;
    const pastedTextLimits = resolvePastedTextLimits(state.config?.pastedTextLimits);
    const attachedTextPasted = canAttachText ? textPastedState.attachedTextPasted : [];
    const pastedAttachments = usePastedAttachments({
        imageState,
        canAttachImages,
        processOtherFiles: canAttachFiles ? fileState.processFiles : null,
        enabled: state.config?.enablePastedAttachments === true && !blocksPrompt,
    });
    const droppedAttachments = useDroppedAttachments({
        processImages: canAttachImages ? imageState.processFiles : null,
        processOtherFiles: canAttachFiles ? fileState.processFiles : null,
        enabled: !blocksPrompt,
    });
    // Screenshots land in the image list; without an image-capable model the row shows greyed out.
    const screenshotModes = state.config?.screenshotModes ?? [];
    const canCaptureScreenshot = screenshotModes.length > 0;
    const screenshotCapture = useScreenshotCapture({ imageState });
    const tabAttachments = useTabAttachments(tabId, attachmentLimits?.tabs?.maxAttached);
    const textareaRef = useRef(/** @type {HTMLTextAreaElement|null} */ (null));
    const mention = useMentionPicker({
        enabled: canAttachTabs && !blocksPrompt,
        query,
        onChange,
        hideChats,
        onToggleTab: tabAttachments.toggleTab,
        isAttached: tabAttachments.isAttached,
        textareaRef,
        anchorRef: containerRef,
    });

    const clearTool = () => {
        if (updatedCreateImageEnabled && activeTool === 'image-generation') {
            setImageGenerationActive(false);
        }
        setActiveTool(null);
    };

    /**
     * @param {import('./chat-tools/tools-menu/ToolsMenu').ToolId} tool
     */
    const handleToggleTool = (tool) => {
        const nextTool = activeTool === tool ? null : tool;
        const nextImageGeneration = nextTool === 'image-generation';

        if (nextImageGeneration) {
            hideChats();
        }

        if (updatedCreateImageEnabled && (imageGenerationActive || nextImageGeneration)) {
            setImageGenerationActive(nextImageGeneration);
        }

        setActiveTool(nextTool);
    };

    const toolsMenu = useToolsMenu({ tools: availableTools, activeTool, onToggle: handleToggleTool });

    /** @type {(query: string, caret?: number) => void} */
    const handleChange = (value, caret) => {
        onChange(value);
        if (!hasVisibleImagesRef.current && !imageGenerationActive && !mention.pickerActive) showChats();
        mention.handleTextChange(value, caret);
    };

    /**
     * @param {object} params
     * @param {string} params.chat
     * @param {import('../../../types/new-tab.js').OpenTarget} params.target
     * @param {boolean} [params.aiTermsAccepted] - Only a click on Ask/Create accepts the terms; Enter submits without it.
     */
    const handleSubmit = async ({ chat, target, aiTermsAccepted = false }) => {
        if (blocksPrompt) return;
        if (submittingRef.current) return;
        submittingRef.current = true;
        try {
            const images = canAttachImages ? imageState.getImagesForSubmission() : null;
            const files = canAttachFiles ? fileState.getFilesForSubmission() : null;
            const pageContext = canAttachTabs ? await tabAttachments.getTabsForSubmission() : null;
            const textPasted = canAttachText ? textPastedState.getTextPastedForSubmission() : undefined;
            // The updated flow submits the native-resolved image model through the GenerateImage tool,
            // because native treats mode "image-generation" as the legacy path and drops the model.
            const updatedImageGeneration = imageGenerationActive && updatedCreateImageEnabled;
            const legacyImageGeneration = imageGenerationActive && !updatedCreateImageEnabled;
            const modelId = legacyImageGeneration ? null : (selectedModel?.id ?? null);
            const reasoningEffort = imageGenerationActive ? null : selectedEffort;
            /** @type {import('../../../types/new-tab.js').SubmitChatAction['toolChoice'] | null} */
            const toolChoice = updatedImageGeneration ? ['GenerateImage'] : webSearchActive ? ['WebSearch'] : null;

            /** @type {SubmitChatAction} */
            const action = {
                chat,
                target,
                ...(legacyImageGeneration && { mode: /** @type {const} */ ('image-generation') }),
                ...(modelId && { modelId }),
                ...(reasoningEffort && { reasoningEffort }),
                ...(toolChoice && { toolChoice }),
                ...(images && { images }),
                ...(files && { files }),
                ...(pageContext && { pageContext }),
                ...(textPasted && { textPasted }),
                ...(aiTermsAccepted && { aiTermsAccepted: true }),
            };

            onSubmit(action);
            imageState.clearAttachedImages();
            screenshotCapture.clearCaptureError();
            fileState.clearAttachedFiles();
            tabAttachments.clearAttachedTabs();
            textPastedState.clearTextPasted();
            clearTool();
        } finally {
            submittingRef.current = false;
        }
    };

    /**
     * Voice handoff: reuses `omnibar_submitChat` with `mode: 'voice-mode'` and an empty chat
     * payload. Native receives the mode in the prompt handoff and routes to the Duck.ai voice
     * flow — same mechanism image-generation uses (no dedicated notify, no `?mode=voice` URL).
     * @param {import('../../../types/new-tab.js').OpenTarget} target
     */
    const handleVoiceSubmit = (target) => {
        if (blocksPrompt) return;
        onSubmit({
            chat: '',
            target,
            mode: /** @type {const} */ ('voice-mode'),
        });
    };

    const fileWarning = canAttachFiles && fileState.fileLimitExceeded;
    const fileError = canAttachFiles ? fileState.fileError : null;
    const tabWarning = canAttachTabs && tabAttachments.tabLimitExceeded;

    const imageMessageShowing = !!(canAttachImages && (imageState.imageLimitExceeded || imageState.imageError));
    const showCaptureError = screenshotCapture.captureError && !imageMessageShowing;
    const showFileError = !!fileError && !imageMessageShowing && !showCaptureError;
    const showFileWarning = fileWarning && !imageMessageShowing && !showCaptureError && !showFileError;
    // Only one attachment message shows at a time; the tab warning falls last in precedence.
    const showTabWarning = tabWarning && !imageMessageShowing && !showCaptureError && !showFileError && !showFileWarning;
    // The typed text plus pastes over the limit; the cap only applies with the pasted-text feature on.
    const currentPromptLength = promptLength(query, attachedTextPasted);
    const hasAttachment = (canAttachImages && hasAttachedImages) || (canAttachFiles && fileState.attachedFiles.length > 0);
    const maxPromptCharacters = promptCharacterLimit({
        maxCharacters: pastedTextLimits.maxCharacters,
        maxCharactersWithAttachments: hasAttachment ? attachmentLimits?.images?.maxInputCharsWithAttachments : null,
    });
    const promptTooLong = pastedTextEnabled && currentPromptLength > maxPromptCharacters;
    const showPromptTooLong =
        promptTooLong && !imageMessageShowing && !showCaptureError && !showFileError && !showFileWarning && !showTabWarning;
    const hasSendableAttachments =
        (canAttachImages && hasAttachedImages) ||
        (canAttachFiles && fileState.attachedFiles.length > 0) ||
        (canAttachTabs && tabAttachments.attachedTabs.length > 0) ||
        attachedTextPasted.length > 0;
    const disabled = blocksPrompt || (!query && !hasSendableAttachments) || imageWarning || fileWarning || tabWarning || promptTooLong;

    const isVoiceChatMode =
        enableVoiceChatAccess &&
        !requiresAiTermsAcceptance &&
        !imageGenerationActive &&
        !hasAttachedImages &&
        fileState.attachedFiles.length === 0 &&
        tabAttachments.attachedTabs.length === 0 &&
        attachedTextPasted.length === 0 &&
        !query;

    /** @type {(event: MouseEvent) => void} */
    const handleClickSubmit = (event) => {
        event.preventDefault();
        if (disabled) return;
        event.stopPropagation();
        handleSubmit({ chat: query, target: eventToTarget(event, platformName), aiTermsAccepted: requiresAiTermsAcceptance });
    };

    /** @type {(event: MouseEvent) => void} */
    const handleClickVoiceChat = (event) => {
        event.preventDefault();
        event.stopPropagation();
        handleVoiceSubmit(eventToTarget(event, platformName));
    };

    const suggestionSet = promptSuggestionSet({
        hasText: query.length > 0,
        imageCount: canAttachImages ? imageState.attachedImages.length : 0,
        fileCount: canAttachFiles ? fileState.attachedFiles.length : 0,
        otherAttachmentCount: (canAttachTabs ? tabAttachments.attachedTabs.length : 0) + attachedTextPasted.length,
        imageGenerationActive,
    });
    const suggestionChips = suggestionSet ? (state.config?.promptSuggestions?.[suggestionSet] ?? []) : [];
    const shownSet = !blocksPrompt && suggestionChips.length > 0 ? suggestionSet : null;

    useEffect(() => {
        if (shownSet) promptSuggestionsShown(shownSet);
    }, [shownSet, promptSuggestionsShown]);

    const suggestionsShown = shownSet !== null;
    useEffect(() => {
        onPromptSuggestionsShownChange?.(suggestionsShown);
        return () => onPromptSuggestionsShownChange?.(false);
    }, [suggestionsShown, onPromptSuggestionsShownChange]);

    const chipRowRef = useChipRowReservedHeight(suggestionsShown, omnibarRef, containerRef, onPromptSuggestionsReservedHeightChange);

    /** @param {PromptSuggestion} chip */
    const handleSelectPromptSuggestion = (chip) => {
        if (!shownSet) return;
        handleChange(chip.text);
        onPromptSuggestionSelect({ set: shownSet, id: chip.id });
        promptSuggestionClicked({ set: shownSet, id: chip.id });
        const start = chip.selection?.start ?? chip.text.length;
        const end = chip.selection ? start + chip.selection.length : start;
        // Defer until the controlled value commits, else the selection is lost.
        queueMicrotask(() => {
            textareaRef.current?.focus();
            textareaRef.current?.setSelectionRange(start, end);
        });
    };

    const showRecentChats = enableRecentAiChats && !imageGenerationActive && !mention.pickerActive;
    const termsButtonLabel = useTermsButtonLabel();
    // A placeholder only shows while the input is empty, so a typed draft hides the preview by itself.
    const fittedPromptPlaceholder = promptPlaceholder && textareaRef.current ? fitToOneLine(promptPlaceholder, textareaRef.current) : null;

    return (
        <div
            ref={containerRef}
            class={styles.aiChatContent}
            data-attachment-warning={imageWarning || fileWarning || tabWarning || promptTooLong || undefined}
            onFocusCapture={(event) => {
                setPromptCollapsed(false);
                if (!isComposerTextarea(event.target)) return;
                if (!hasVisibleImagesRef.current && !imageGenerationActive && !mention.pickerActive) showChats();
            }}
            onBlurCapture={(event) => {
                if (focusStaysWithin(omnibarRef, event)) return;
                setPromptCollapsed(true);
                // Don't hide the list while the native deletion dialog is open
                if (deletionInProgress.current) {
                    return;
                }

                hideChats();
            }}
        >
            <ResizingContainer className={styles.field}>
                <AiChatForm
                    query={query}
                    autoFocus={autoFocus}
                    collapsed={promptCollapsed}
                    disabled={disabled}
                    readOnly={blocksPrompt}
                    placeholder={fittedPromptPlaceholder ?? (imageGenerationActive ? imageGenerationPlaceholder : undefined)}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onTextareaKeyDown={mention.handleTextareaKeyDown}
                    combobox={mention.combobox}
                    textareaRef={textareaRef}
                    onPaste={(event) => {
                        if (canAttachText && !blocksPrompt) textPastedState.handlePaste(event, pastedTextLimits.pasteConversionThreshold);
                        if (!event.defaultPrevented) pastedAttachments.handlePaste(event);
                    }}
                    onDragOver={droppedAttachments.handleDragOver}
                    onDrop={droppedAttachments.handleDrop}
                    toolbarLeft={
                        <Fragment>
                            {(canAttachImages || canAttachFiles || canAttachTabs || canCaptureScreenshot) && (
                                <AttachMenu
                                    image={
                                        canAttachImages
                                            ? {
                                                  processFiles: imageState.processFiles,
                                                  disabled: blocksPrompt || imageState.imageUploadDisabled,
                                                  maxImages: imageState.maxImages,
                                              }
                                            : null
                                    }
                                    file={
                                        canAttachFiles
                                            ? {
                                                  processFiles: fileState.processFiles,
                                                  disabled: blocksPrompt || fileState.fileUploadDisabled,
                                                  mimeTypes: selectedModel?.supportedFileTypes ?? [],
                                              }
                                            : null
                                    }
                                    tabsEnabled={canAttachTabs}
                                    disabled={blocksPrompt}
                                    onToggleTab={tabAttachments.toggleTab}
                                    isAttached={tabAttachments.isAttached}
                                    maxTabs={tabAttachments.maxTabs}
                                    screenshot={
                                        canCaptureScreenshot
                                            ? {
                                                  modes: screenshotModes,
                                                  onCapture: screenshotCapture.capture,
                                                  disabled:
                                                      blocksPrompt ||
                                                      !canAttachImages ||
                                                      screenshotCapture.capturing ||
                                                      imageState.imageUploadDisabled,
                                              }
                                            : null
                                    }
                                />
                            )}
                            {toolsMenu.items.length > 0 && (
                                <ToolsMenu
                                    items={toolsMenu.items}
                                    activeItem={toolsMenu.activeItem}
                                    isCollapsed={toolsMenu.isCollapsed}
                                    disabled={blocksPrompt}
                                />
                            )}
                        </Fragment>
                    }
                    toolbarRight={
                        <Fragment>
                            {!imageGenerationActive && <ReasoningPickerTool />}
                            {(!imageGenerationActive || updatedCreateImageEnabled) && (
                                <ModelSelectorTool readOnly={imageGenerationActive && updatedCreateImageEnabled} />
                            )}
                            {isVoiceChatMode ? (
                                <button
                                    tabIndex={blocksPrompt ? -1 : 0}
                                    type="button"
                                    class={aiChatFormStyles.submitButton}
                                    aria-label={t('omnibar_aiChatFormVoiceButtonLabel')}
                                    disabled={blocksPrompt}
                                    onClick={handleClickVoiceChat}
                                    onAuxClick={handleClickVoiceChat}
                                >
                                    <VoiceIcon class={aiChatFormStyles.voiceIcon} />
                                </button>
                            ) : (
                                <button
                                    tabIndex={0}
                                    type="submit"
                                    class={cn(
                                        aiChatFormStyles.submitButton,
                                        requiresAiTermsAcceptance && aiChatFormStyles.termsSubmitButton,
                                    )}
                                    aria-label={requiresAiTermsAcceptance ? undefined : t('omnibar_aiChatFormSubmitButtonLabel')}
                                    aria-describedby={requiresAiTermsAcceptance ? TERMS_DISCLAIMER_ID : undefined}
                                    disabled={disabled}
                                    onClick={handleClickSubmit}
                                    onAuxClick={handleClickSubmit}
                                >
                                    {requiresAiTermsAcceptance ? termsButtonLabel : <ArrowRightIcon />}
                                </button>
                            )}
                        </Fragment>
                    }
                >
                    <AttachmentChips
                        tabs={canAttachTabs ? tabAttachments.attachedTabs : []}
                        files={canAttachFiles ? fileState.attachedFiles : []}
                        images={canAttachImages ? imageState.attachedImages : []}
                        textPasted={attachedTextPasted}
                        onRemoveTab={tabAttachments.removeTab}
                        onRemoveFile={fileState.handleRemoveFile}
                        onRemoveImage={imageState.handleRemoveImage}
                        onRemoveTextPasted={textPastedState.removeTextPasted}
                        onEditTextPasted={textPastedState.updateTextPasted}
                        textPastedLimit={{ promptLength: currentPromptLength, maxCharacters: maxPromptCharacters }}
                    />
                    {showCaptureError && (
                        <p class={styles.attachmentWarning} role="alert">
                            {t('omnibar_screenshotCaptureError')}
                        </p>
                    )}
                    {showFileError && (
                        <p class={styles.attachmentWarning} role="alert">
                            {t('omnibar_fileTooLargeError', { limit: String(fileState.maxFileSizeMB ?? '') })}
                        </p>
                    )}
                    {showFileWarning && (
                        <p class={styles.attachmentWarning} role="alert">
                            {t('omnibar_fileAttachmentLimitWarning', { limit: String(fileState.maxFiles) })}
                        </p>
                    )}
                    {showTabWarning && (
                        <p class={styles.attachmentWarning} role="alert">
                            {t('omnibar_tabAttachmentLimitWarning', { limit: String(tabAttachments.maxTabs) })}
                        </p>
                    )}
                    {showPromptTooLong && (
                        <p class={styles.attachmentWarning} role="alert">
                            {t('omnibar_promptTooLongWarning', { limit: String(maxPromptCharacters) })}
                        </p>
                    )}
                    <ImageAttachmentContent
                        state={imageState}
                        supportsImageUpload={canAttachImages}
                        onVisibleImagesChange={(hasImages) => {
                            hasVisibleImagesRef.current = hasImages;
                            if (hasImages) {
                                hideChats();
                            } else if (document.activeElement?.tagName === 'TEXTAREA' && !mention.pickerActive) {
                                showChats();
                            }
                        }}
                        onImageWarningChange={setImageWarning}
                    />
                </AiChatForm>
            </ResizingContainer>
            {shownSet && <PromptSuggestions chips={suggestionChips} onSelect={handleSelectPromptSuggestion} containerRef={chipRowRef} />}
            {mention.pickerProps && (
                <div class={styles.tabPickerWrapper} style={mention.wrapperStyle}>
                    <MentionPicker {...mention.pickerProps} />
                </div>
            )}
            {showRecentChats && <AiChatsList className={styles.aiChatsList} />}
        </div>
    );
}
