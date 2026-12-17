import { createContext, h } from 'preact';
import { useContext } from 'preact/hooks';
import { OmnibarContext } from '../../OmnibarProvider';
import { useSelectedModel } from '../../useSelectedModel';
import { useFileAttachments } from '../file-attachment/useFileAttachments';
import { useImageAttachments } from '../image-attachment/useImageAttachments';
import { useActiveTools } from '../useActiveTools';
import { useScreenshotCapture } from '../image-attachment/useScreenshotCapture';
import { promptCharacterLimit, promptLength, resolvePastedTextLimits } from '../text-pasted/textPasted';
import { useAttachmentErrors } from './useAttachmentErrors';
import { useTextPasted } from '../text-pasted/useTextPasted';
import { useTabAttachments } from '../tab-attachment/useTabAttachments';

/**
 * @typedef {{
 *   imageState: ReturnType<typeof useImageAttachments>,
 *   fileState: ReturnType<typeof useFileAttachments>,
 *   textPastedState: ReturnType<typeof useTextPasted>,
 *   tabAttachments: ReturnType<typeof useTabAttachments>,
 *   screenshotCapture: ReturnType<typeof useScreenshotCapture>,
 *   errors: ReturnType<typeof useAttachmentErrors>,
 *   hasBlockingError: boolean,
 *   canAttachImages: boolean,
 *   canAttachFiles: boolean,
 *   canAttachTabs: boolean,
 *   canAttachText: boolean,
 *   maxPromptCharacters: number,
 *   currentPromptLength: number,
 *   tabId: string|null|undefined,
 * }} AttachmentsContextValue
 */

/** @type {import('preact').Context<AttachmentsContextValue|null>} */
const AttachmentsContext = createContext(null);

/**
 * @param {object} props
 * @param {string} props.query
 * @param {boolean} props.enableAttachTabs
 * @param {string|null|undefined} props.tabId
 * @param {import('preact').ComponentChildren} props.children
 */
export function AttachmentsProvider({ tabId, query, enableAttachTabs, children }) {
    const { state } = useContext(OmnibarContext);
    const { selectedModel } = useSelectedModel();
    const attachmentLimits = state.config?.attachmentLimits;
    const imageState = useImageAttachments({ tabId, maxImages: attachmentLimits?.images?.maxPerTurn });
    const fileState = useFileAttachments({
        supportedFileTypes: selectedModel?.supportedFileTypes,
        tabId,
        maxFiles: attachmentLimits?.files?.maxPerConversation,
        maxFileSizeMB: attachmentLimits?.files?.maxFileSizeMB,
    });
    const textPastedState = useTextPasted({ tabId });
    const tabAttachments = useTabAttachments(tabId, attachmentLimits?.tabs?.maxAttached);

    const screenshotCapture = useScreenshotCapture({ imageState });
    const { imageGenerationActive } = useActiveTools();
    const canAttachImages = (selectedModel?.supportsImageUpload ?? false) || imageGenerationActive;
    const canAttachFiles = !imageGenerationActive && (selectedModel?.supportedFileTypes?.length ?? 0) > 0;
    const canAttachTabs = enableAttachTabs && !imageGenerationActive;
    const pastedTextEnabled = state.config?.enablePastedText === true;
    const canAttachText = pastedTextEnabled && !imageGenerationActive;
    const pastes = canAttachText ? textPastedState.attachedTextPasted : [];
    const hasAttachment =
        (canAttachImages && imageState.attachedImages.length > 0) || (canAttachFiles && fileState.attachedFiles.length > 0);
    const currentPromptLength = promptLength(query, pastes);
    const maxPromptCharacters = promptCharacterLimit({
        maxCharacters: resolvePastedTextLimits(state.config?.pastedTextLimits).maxCharacters,
        maxCharactersWithAttachments: hasAttachment ? attachmentLimits?.images?.maxInputCharsWithAttachments : null,
    });
    const errors = useAttachmentErrors([
        { id: 'imageLimit', active: canAttachImages && imageState.imageLimitExceeded },
        { id: 'fileLimit', active: canAttachFiles && fileState.fileLimitExceeded },
        { id: 'tabLimit', active: canAttachTabs && tabAttachments.tabLimitExceeded },
        { id: 'promptLength', active: pastedTextEnabled && currentPromptLength > maxPromptCharacters },
        {
            id: 'pageRead',
            active: canAttachTabs && tabAttachments.tabReadError,
            deferExpiration: true,
        },
        { id: 'fileTooLarge', active: canAttachFiles && fileState.fileError },
        { id: 'imageRead', active: canAttachImages && imageState.imageError },
        { id: 'screenshot', active: screenshotCapture.captureError },
    ]);
    const hasBlockingError = errors.some((error) => error.active === true);
    return (
        <AttachmentsContext.Provider
            value={{
                imageState,
                fileState,
                textPastedState,
                tabAttachments,
                screenshotCapture,
                errors,
                hasBlockingError,
                canAttachImages,
                canAttachFiles,
                canAttachTabs,
                canAttachText,
                maxPromptCharacters,
                currentPromptLength,
                tabId,
            }}
        >
            {children}
        </AttachmentsContext.Provider>
    );
}

export function useAttachmentsContext() {
    const context = useContext(AttachmentsContext);
    if (!context) {
        throw new Error('useAttachmentsContext must be used within an AttachmentsProvider');
    }
    return context;
}
