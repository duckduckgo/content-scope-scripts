const PDF_INSPECTION_TIMEOUT_MS = 3000;

/**
 * @param {string} data
 * @param {number} pageLimit
 * @param {Pick<import('../../../omnibar.service.js').OmnibarService, 'inspectPdf'> | null} service
 * @returns {Promise<'fileUnreadable' | 'fileTooManyPages' | 'fileEncrypted' | null>}
 */
export async function inspectPdfAttachment(data, pageLimit, service) {
    if (!service) return null;

    let timeoutId;
    try {
        // Older native builds may reject the request or leave it unanswered.
        /** @type {Promise<null>} */
        const timeout = new Promise((resolve) => {
            timeoutId = setTimeout(() => resolve(null), PDF_INSPECTION_TIMEOUT_MS);
        });
        const result = await Promise.race([service.inspectPdf(data), timeout]);
        switch (result?.status) {
            case 'readable':
                return result.pageCount > pageLimit ? 'fileTooManyPages' : null;
            case 'encrypted':
                return 'fileEncrypted';
            case 'unreadable':
                return 'fileUnreadable';
            default:
                return null;
        }
    } catch {
        return null;
    } finally {
        clearTimeout(timeoutId);
    }
}
