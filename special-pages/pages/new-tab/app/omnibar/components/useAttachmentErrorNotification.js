import { useEffect } from 'preact/hooks';
import { useMessaging } from '../../types';

/** @typedef {import('./chat-tools/attachments/attachmentErrors.js').RankedAttachmentError} RankedAttachmentError */

const ATTACHMENT_ERROR_REASONS = /** @type {const} */ ({
    attachmentsUnavailable: 'unavailable',
    characterLimit: 'length_exceeded',
    fileEncrypted: 'unreadable',
    fileLimit: 'count_exceeded',
    fileTooLarge: 'size_exceeded',
    fileTooManyPages: 'count_exceeded',
    fileUnreadable: 'unreadable',
    fileUnsupported: 'unsupported_type',
    imageLimit: 'count_exceeded',
    imageRead: 'unreadable',
    messageTooLong: 'length_exceeded',
    pageFileTooLarge: 'size_exceeded',
    pageRead: 'unreadable',
    promptLength: 'length_exceeded',
    screenshot: 'capture_failed',
    tabLimit: 'count_exceeded',
});

/**
 * @param {RankedAttachmentError | undefined} error
 * @param {boolean} imageTooLarge
 */
export function useAttachmentErrorNotification(error, imageTooLarge) {
    const messaging = useMessaging();
    const reason = error?.id === 'imageRead' && imageTooLarge ? 'size_exceeded' : error && ATTACHMENT_ERROR_REASONS[error.id];
    useEffect(() => {
        if (!error || !reason) return;
        const id = error.id === 'pageFileTooLarge' ? 'fileTooLarge' : error.id === 'fileEncrypted' ? 'fileUnreadable' : error.id;
        messaging.messaging.notify('omnibar_attachmentErrorShown', { error: id, reason });
    }, [error, reason, messaging]);
}
