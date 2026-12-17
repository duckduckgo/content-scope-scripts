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
import { getSupportedAttachmentTypeLabels } from '../tab-attachment/fileChannels';

/**
 * @typedef {{
 *   imageState: ReturnType<typeof useImageAttachments>,
 *   fileState: ReturnType<typeof useFileAttachments>,
 *   supportedAttachmentTypeLabels: string[],
 *   textPastedState: ReturnType<typeof useTextPasted>,
 *   tabAttachments: ReturnType<typeof import('../tab-attachment/useTabAttachments').useTabAttachments>,
 *   screenshotCapture: ReturnType<typeof useScreenshotCapture>,
 *   errors: ReturnType<typeof useAttachmentErrors>,
 *   hasBlockingError: boolean,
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
 * @param {AttachmentsContextValue['tabAttachments']} props.tabAttachments
 * @param {string|null|undefined} props.tabId
 * @param {import('preact').ComponentChildren} props.children
 */
export function AttachmentsProvider({ tabId, query, enableAttachTabs, tabAttachments, children }) {
    const { state } = useContext(OmnibarContext);
    const { selectedModel } = useSelectedModel();
    const attachmentLimits = state.config?.attachmentLimits;
    const imageState = useImageAttachments({ tabId, maxImages: attachmentLimits?.images?.maxPerTurn });
    const { imageGenerationActive } = useActiveTools();
    const attachmentsUnavailable = state.config?.fileAttachmentsUnavailable === true;
    const supportedFileTypes = imageGenerationActive ? [] : (selectedModel?.supportedFileTypes ?? []);
    const fileState = useFileAttachments({
        supportedFileTypes,
        tabId,
        maxFiles: attachmentLimits?.files?.maxPerConversation,
        maxFileSizeMB: attachmentLimits?.files?.maxFileSizeMB,
        maxPagesPerFile: attachmentLimits?.files?.maxPagesPerFile,
        attachmentsUnavailable,
    });
    const textPastedState = useTextPasted({ tabId });

    const screenshotCapture = useScreenshotCapture({ imageState });
    const canAttachImages = selectedModel?.supportsImageUpload || imageGenerationActive;
    const canAttachFiles = supportedFileTypes.length > 0;
    const canAttachTabs = enableAttachTabs && !imageGenerationActive;
    const pastedTextEnabled = state.config?.enablePastedText === true;
    const pastes = pastedTextEnabled && !imageGenerationActive ? textPastedState.attachedTextPasted : [];
    const hasAttachment =
        (canAttachImages && imageState.attachedImages.length > 0) || (canAttachFiles && fileState.attachedFiles.length > 0);
    const currentPromptLength = promptLength(query, pastes);
    const generalPromptLimit = resolvePastedTextLimits(state.config?.pastedTextLimits).maxCharacters;
    const maxPromptCharacters = promptCharacterLimit({
        maxCharacters: generalPromptLimit,
        maxCharactersWithAttachments: hasAttachment ? attachmentLimits?.images?.maxInputCharsWithAttachments : null,
    });
    const pickedFileCount = canAttachFiles ? fileState.attachedFiles.length : 0;
    const pdfTabCount = canAttachTabs ? tabAttachments.pdfTabCount : 0;
    const errors = useAttachmentErrors([
        { id: 'imageLimit', active: canAttachImages && imageState.imageLimitExceeded },
        { id: 'fileLimit', active: pickedFileCount + pdfTabCount > fileState.maxFiles },
        { id: 'tabLimit', active: canAttachTabs && tabAttachments.tabLimitExceeded },
        {
            id: 'promptLength',
            active: pastedTextEnabled && currentPromptLength > generalPromptLimit && pastes.length === 0 && !hasAttachment,
        },
        {
            id: 'characterLimit',
            active: pastedTextEnabled && currentPromptLength > generalPromptLimit && (pastes.length > 0 || hasAttachment),
        },
        {
            id: 'messageTooLong',
            active:
                maxPromptCharacters < generalPromptLimit &&
                currentPromptLength > maxPromptCharacters &&
                (!pastedTextEnabled || currentPromptLength <= generalPromptLimit),
        },
        {
            id: tabAttachments.tabReadError?.id ?? 'pageRead',
            active: canAttachTabs && tabAttachments.tabReadError,
            deferExpiration: true,
            showWithRequired: tabAttachments.tabReadError?.forSubmission,
        },
        { id: 'fileTooLarge', active: fileState.fileErrors.fileTooLarge ?? null },
        { id: 'fileTooManyPages', active: fileState.fileErrors.fileTooManyPages ?? null },
        { id: 'fileUnreadable', active: fileState.fileErrors.fileUnreadable ?? null },
        { id: 'fileEncrypted', active: fileState.fileErrors.fileEncrypted ?? null },
        {
            id: 'fileUnsupported',
            active: (!imageGenerationActive && fileState.hasUnsupportedFiles) || fileState.fileErrors.fileUnsupported || null,
        },
        {
            id: 'attachmentsUnavailable',
            active:
                (!imageGenerationActive && attachmentsUnavailable && fileState.attachedFiles.length > 0) ||
                fileState.fileErrors.attachmentsUnavailable ||
                null,
        },
        { id: 'imageRead', active: canAttachImages && imageState.imageError },
        { id: 'screenshot', active: screenshotCapture.captureError },
    ]);
    const hasBlockingError = errors.some((error) => error.active === true);
    return (
        <AttachmentsContext.Provider
            value={{
                imageState,
                fileState,
                supportedAttachmentTypeLabels: getSupportedAttachmentTypeLabels(canAttachImages, supportedFileTypes),
                textPastedState,
                tabAttachments,
                screenshotCapture,
                errors,
                hasBlockingError,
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
