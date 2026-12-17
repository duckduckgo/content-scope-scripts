/**
 * @typedef {'imageLimit' | 'fileLimit' | 'tabLimit' | 'promptLength' | 'characterLimit' | 'messageTooLong' | 'fileTooManyPages' | 'fileEncrypted' | 'fileUnreadable' | 'fileUnsupported' | 'attachmentsUnavailable' | 'pageFileTooLarge' | 'pageRead' | 'imageRead' | 'fileTooLarge' | 'screenshot'} AttachmentErrorId
 * @typedef {{ id: AttachmentErrorId, active: boolean | object | null, deferExpiration?: boolean, showWithRequired?: boolean }} AttachmentErrorCondition
 * @typedef {AttachmentErrorCondition & { expiresAt: number }} RankedAttachmentError
 */

export const ATTACHMENT_ERROR_DURATION = 6000;
const REJECTIONS_SHOWN_WITH_REQUIRED = new Set(['pageFileTooLarge', 'fileTooLarge', 'fileTooManyPages', 'fileEncrypted', 'fileUnreadable']);

/**
 * Give newly active conditions a place at the front. A condition keeps its rank while it applies,
 * even if another error replaces it in the drawer.
 * @param {RankedAttachmentError[]} previous
 * @param {AttachmentErrorCondition[]} conditions
 * @param {number} now
 * @returns {RankedAttachmentError[]}
 */
export function rankAttachmentErrors(previous, conditions, now) {
    const next = previous.filter((error) => conditions.some(({ id, active }) => id === error.id && active === error.active));
    for (const condition of conditions) {
        if (!condition.active || next.some(({ id, active }) => id === condition.id && active === condition.active)) continue;
        const expiresAt = condition.active === true || condition.deferExpiration ? Infinity : now + ATTACHMENT_ERROR_DURATION;
        next.push({ ...condition, expiresAt });
    }
    return next.length === previous.length && next.every((error, index) => error === previous[index]) ? previous : next;
}

/**
 * Show PDF rejections and requested read failures alongside required notices.
 * @param {RankedAttachmentError[]} ranked
 * @param {boolean} hasRequired
 * @param {number} now
 */
export function visibleAttachmentError(ranked, hasRequired, now) {
    const hasPersistent = ranked.some((error) => error.active === true);
    for (let index = ranked.length - 1; index >= 0; index--) {
        const error = ranked[index];
        if (hasRequired && !hasPersistent && !error.showWithRequired && !REJECTIONS_SHOWN_WITH_REQUIRED.has(error.id)) continue;
        if (error.expiresAt > now) return error;
    }
    return undefined;
}
