const PDF_INSPECTION_TIMEOUT_MS = 10_000;

/**
 * @param {string} data
 * @param {number} pageLimit
 * @param {Pick<import('../../../omnibar.service.js').OmnibarService, 'inspectPdf'> | null} service
 * @returns {Promise<'fileUnreadable' | 'fileTooManyPages' | 'fileEncrypted' | null>}
 */
export async function inspectPdfAttachment(data, pageLimit, service) {
    if (!service) return null;

    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timer;
    /** @type {Promise<null>} */
    const timeout = new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), PDF_INSPECTION_TIMEOUT_MS);
    });
    try {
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
        clearTimeout(timer);
    }
}
