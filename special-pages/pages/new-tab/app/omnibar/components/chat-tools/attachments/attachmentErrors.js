/**
 * @typedef {'imageLimit' | 'fileLimit' | 'tabLimit' | 'promptLength' | 'characterLimit' | 'messageTooLong' | 'fileTooManyPages' | 'fileUnreadable' | 'fileUnsupported' | 'attachmentsUnavailable' | 'pageFileTooLarge' | 'pageRead' | 'imageRead' | 'fileTooLarge' | 'screenshot'} AttachmentErrorId
 * @typedef {{ id: AttachmentErrorId, active: boolean | object | null }} AttachmentErrorCondition
 * @typedef {AttachmentErrorCondition & { expiresAt: number }} RankedAttachmentError
 */

export const ATTACHMENT_ERROR_DURATION = 6000;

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
        if (!condition.active || next.some(({ id }) => id === condition.id)) continue;
        const expiresAt = condition.active === true ? Infinity : now + ATTACHMENT_ERROR_DURATION;
        next.push({ ...condition, expiresAt });
    }
    return next.length === previous.length && next.every((error, index) => error === previous[index]) ? previous : next;
}

/**
 * Only size rejections can appear alongside required notices when no persistent error is active.
 * @param {RankedAttachmentError[]} ranked
 * @param {boolean} hasRequired
 * @param {number} now
 */
export function visibleAttachmentError(ranked, hasRequired, now) {
    const hasPersistent = ranked.some((error) => error.active === true);
    for (let index = ranked.length - 1; index >= 0; index--) {
        const error = ranked[index];
        if (hasRequired && !hasPersistent && error.id !== 'pageFileTooLarge' && error.id !== 'fileTooLarge') continue;
        if (error.expiresAt > now) return error;
    }
    return undefined;
}
