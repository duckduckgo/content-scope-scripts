/**
 * @typedef {import('../../../../types/new-tab.js').PromptSuggestionSet} PromptSuggestionSet
 */

/**
 * Which prompt suggestion set fits the composer's state, or `null` when none does. Tabs and pasted text don't pick a set,
 * but alongside images or files they make the attachments mixed, which shows no chips.
 *
 * @param {object} params
 * @param {boolean} params.hasText
 * @param {number} params.imageCount
 * @param {number} params.fileCount
 * @param {number} params.otherAttachmentCount - Attached tabs plus pasted-text attachments.
 * @param {boolean} params.imageGenerationActive
 * @returns {PromptSuggestionSet | null}
 */
export function promptSuggestionSet({ hasText, imageCount, fileCount, otherAttachmentCount, imageGenerationActive }) {
    if (hasText) return null;
    if (imageGenerationActive) return imageCount + fileCount + otherAttachmentCount === 0 ? 'createImage' : null;
    if (otherAttachmentCount > 0) return null;
    if (imageCount > 0 && fileCount === 0) return 'image';
    if (fileCount > 0 && imageCount === 0) return 'file';
    return null;
}
