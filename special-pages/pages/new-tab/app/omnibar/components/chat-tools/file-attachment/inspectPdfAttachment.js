/**
 * @param {string} data
 * @param {number} pageLimit
 * @param {Pick<import('../../../omnibar.service.js').OmnibarService, 'inspectPdf'> | null} service
 * @returns {Promise<'fileUnreadable' | 'fileTooManyPages' | 'fileEncrypted' | null>}
 */
export async function inspectPdfAttachment(data, pageLimit, service) {
    if (!service) return null;

    try {
        const result = await service.inspectPdf(data);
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
    }
}
