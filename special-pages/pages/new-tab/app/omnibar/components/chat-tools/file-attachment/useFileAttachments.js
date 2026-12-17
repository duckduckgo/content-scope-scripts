import { useState } from 'preact/hooks';
import { useOmnibarService } from '../../OmnibarProvider.js';
import { FileAttachments } from '../../PersistentOmnibarValuesProvider';
import { resolveFileMimeType } from '../tab-attachment/fileChannels';
import { FILE_READ_TIMEOUT, readFileAsDataUrl } from '../attachments/readFileAsDataUrl';
import { ATTACHMENT_ERROR_DURATION } from '../attachments/attachmentErrors';
import { base64ByteLength } from '../attachments/attachmentText';
import { inspectPdfAttachment } from './inspectPdfAttachment.js';

const { useStateWithLocalPersistence } = FileAttachments;

/**
 * `addedAtRelative` is a `performance.now()` value used to sort attachments by attach order.
 * @typedef {{ data: string, fileName: string, mimeType: string, addedAtRelative: number }} AttachedFile
 * @typedef {'fileTooLarge' | 'fileTooManyPages' | 'fileUnreadable' | 'fileUnsupported' | 'attachmentsUnavailable'} FileError
 * @typedef {Partial<Record<FileError, { expiresAt: number }>>} FileErrors
 */

export const MAX_FILES = 3;
export const MAX_FILE_SIZE_MB = 25;
export const MAX_PDF_PAGES = 50;

const BYTES_PER_MB = 1024 * 1024;

/**
 * @param {object} params
 * @param {string[]} [params.supportedFileTypes]
 * @param {string|null|undefined} [params.tabId]
 * @param {number} [params.maxFiles]
 * @param {number} [params.maxFileSizeMB]
 * @param {number} [params.maxPagesPerFile]
 * @param {boolean} [params.attachmentsUnavailable]
 */
export function useFileAttachments({
    supportedFileTypes,
    tabId,
    maxFiles = MAX_FILES,
    maxFileSizeMB = MAX_FILE_SIZE_MB,
    maxPagesPerFile = MAX_PDF_PAGES,
    attachmentsUnavailable = false,
} = {}) {
    const service = useOmnibarService();
    const [attachedFiles, setAttachedFiles] = useStateWithLocalPersistence(tabId);
    const [fileErrors, setFileErrors] = useState(/** @type {FileErrors} */ ({}));
    const [pendingCount, setPendingCount] = useState(0);
    const allowList = supportedFileTypes ?? [];

    // Keep the chips when the selected model or the server's availability changes.
    // The composer blocks Send until the files can be sent or are removed.
    const hasUnsupportedFiles = attachedFiles.some((file) => !allowList.includes(file.mimeType));
    const maxFileBytes = maxFileSizeMB * BYTES_PER_MB;

    /** @type {(files: File[]) => Promise<void>} */
    const processFiles = async (files) => {
        const names = new Set(attachedFiles.map((file) => file.fileName));
        const newFiles = files.filter((file) => {
            if (names.has(file.name)) return false;
            names.add(file.name);
            return true;
        });
        if (newFiles.length === 0) return;
        if (attachmentsUnavailable) {
            setFileErrors({ attachmentsUnavailable: { expiresAt: performance.now() + ATTACHMENT_ERROR_DURATION } });
            return;
        }

        const addedAtRelative = performance.now();
        setFileErrors({});
        setPendingCount((count) => count + 1);
        try {
            const results = await Promise.all(
                newFiles.map(async (file) => {
                    const mimeType = resolveFileMimeType(file, allowList);
                    if (!mimeType) return /** @type {const} */ ('fileUnsupported');
                    if (file.size > maxFileBytes) return /** @type {const} */ ('fileTooLarge');

                    try {
                        const attachment = await readFileAsBase64(file, mimeType);
                        if (mimeType === 'application/pdf') {
                            const error = await inspectPdfAttachment(attachment.data, maxPagesPerFile, service);
                            if (error) return error;
                        }
                        return { ...attachment, addedAtRelative };
                    } catch {
                        return /** @type {const} */ ('fileUnreadable');
                    }
                }),
            );

            /** @type {AttachedFile[]} */
            const accepted = [];
            /** @type {FileErrors} */
            const errors = {};
            const expiresAt = performance.now() + ATTACHMENT_ERROR_DURATION;
            for (const result of results) {
                if (typeof result === 'string') errors[result] = { expiresAt };
                else accepted.push(result);
            }
            if (accepted.length > 0) {
                setAttachedFiles((prev) => {
                    const attachedNames = new Set(prev.map((file) => file.fileName));
                    const distinct = accepted.filter((file) => !attachedNames.has(file.fileName));
                    return distinct.length ? [...prev, ...distinct] : prev;
                });
            }
            setFileErrors((prev) => ({ ...prev, ...errors }));
        } finally {
            setPendingCount((count) => count - 1);
        }
    };

    /**
     * Runs a picked PDF's size and page checks on PDF bytes from another source, such as an open tab.
     * @param {string} data base64
     * @returns {Promise<FileError | null>}
     */
    const validatePdf = (data) => {
        if (base64ByteLength(data) > maxFileBytes) return Promise.resolve(/** @type {const} */ ('fileTooLarge'));
        return inspectPdfAttachment(data, maxPagesPerFile, service);
    };

    /** @param {FileError} error */
    const reportFileError = (error) => {
        setFileErrors((prev) => ({ ...prev, [error]: { expiresAt: performance.now() + ATTACHMENT_ERROR_DURATION } }));
    };

    /** @param {number} index */
    const handleRemoveFile = (index) => {
        setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
    };

    /** @returns {Omit<AttachedFile, 'addedAtRelative'>[] | undefined} */
    const getFilesForSubmission = () => {
        if (attachedFiles.length === 0) return undefined;
        return attachedFiles.map(({ data, fileName, mimeType }) => ({ data, fileName, mimeType }));
    };

    return {
        attachedFiles,
        processFiles,
        handleRemoveFile,
        clearAttachedFiles: () => setAttachedFiles([]),
        fileUploadDisabled: allowList.length === 0,
        hasUnsupportedFiles,
        pendingCount,
        getFilesForSubmission,
        validatePdf,
        reportFileError,
        fileErrors,
        maxFiles,
        maxFileSizeMB,
        maxPagesPerFile,
    };
}

/**
 * @param {File} file
 * @param {string} mimeType
 * @returns {Promise<Omit<AttachedFile, 'addedAtRelative'>>}
 */
async function readFileAsBase64(file, mimeType) {
    const result = await readFileAsDataUrl(file, FILE_READ_TIMEOUT);
    const commaIndex = result.indexOf(',');
    if (commaIndex < 0 || commaIndex === result.length - 1) {
        throw new Error('FileReader returned no attachment data');
    }
    return { data: result.slice(commaIndex + 1), fileName: file.name, mimeType };
}
