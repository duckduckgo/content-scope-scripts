/**
 * @param {string} data
 * @param {number} pageLimit
 * @returns {Promise<'fileUnreadable' | 'fileTooManyPages' | null>}
 */
export async function inspectPdfAttachment(data, pageLimit) {
    try {
        const { PDFDocument } = await import('pdf-lib');
        const document = await PDFDocument.load(data, { updateMetadata: false });
        const pageCount = document.getPageCount();
        return pageCount > pageLimit ? 'fileTooManyPages' : null;
    } catch {
        return 'fileUnreadable';
    }
}
