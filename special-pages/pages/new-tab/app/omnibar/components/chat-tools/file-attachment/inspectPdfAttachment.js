/**
 * @param {string} data
 * @param {number} pageLimit
 * @returns {Promise<'fileUnreadable' | 'fileTooManyPages' | 'fileEncrypted' | null>}
 */
export async function inspectPdfAttachment(data, pageLimit) {
    try {
        const { PDFDocument } = await import('pdf-lib');
        const document = await PDFDocument.load(data, { updateMetadata: false, ignoreEncryption: true });
        if (document.isEncrypted) return 'fileEncrypted';
        const pageCount = document.getPageCount();
        return pageCount > pageLimit ? 'fileTooManyPages' : null;
    } catch {
        return 'fileUnreadable';
    }
}
