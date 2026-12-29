/**
 * Reads `init.paths` for the segmented onboarding. Kept free of Preact and JSON imports so unit tests can load it.
 *
 * @typedef {import('../types/onboarding.ts').DownloadReason} DownloadReason
 * @typedef {import('../types/onboarding.ts').Paths} Paths
 */

/**
 * Every download reason the page has a card for, in the order it shows them.
 * Native picks which appear, through `init.paths.downloadReason`. Like `STEPS_ORDER`, the order is the page's own.
 * @type {DownloadReason[]}
 */
export const DOWNLOAD_REASONS_ORDER = ['browserPrivately', 'privateAIChat', 'noAI', 'blockAds'];

/**
 * The known reasons, each with the steps of its path.
 * @template {string} StepId
 * @typedef {Partial<Record<DownloadReason, StepId[]>>} ReasonPaths
 */

/**
 * Keeps the reasons and steps the page knows, one by one, and puts each path's steps in the page's order.
 * Steps already shown before the reason screen are left out of every path.
 *
 * @template {string} StepId
 * @param {Paths['downloadReason'] | null | undefined} downloadReasonPaths
 * @param {object} page
 * @param {StepId[]} page.order - every step the page can show after the reason screen, in its own order
 * @param {StepId[]} page.before - the steps shown before the reason screen
 * @return {ReasonPaths<StepId>}
 */
export function parseReasonPaths(downloadReasonPaths, { order, before }) {
    if (!downloadReasonPaths || typeof downloadReasonPaths !== 'object') return {};
    /** @type {ReasonPaths<StepId>} */
    const result = {};
    for (const [reason, path] of Object.entries(downloadReasonPaths)) {
        if (!DOWNLOAD_REASONS_ORDER.includes(/** @type {DownloadReason} */ (reason))) {
            console.warn('ignoring unknown download reason:', reason);
            continue;
        }
        const steps = Array.isArray(path?.steps) ? path.steps : [];
        const unknown = steps.filter((id) => !order.includes(/** @type {StepId} */ (id)));
        if (unknown.length > 0) console.warn(`ignoring unknown steps in the ${reason} path:`, unknown);
        result[/** @type {DownloadReason} */ (reason)] = order.filter((id) => steps.includes(id) && !before.includes(id));
    }
    return result;
}

/**
 * The reasons in `reasonPaths` that have a step to show, in the page's order.
 * A reason whose path is empty is left out, since picking it would lead nowhere.
 *
 * @param {ReasonPaths<string>} reasonPaths
 * @return {DownloadReason[]}
 */
export function knownReasons(reasonPaths) {
    return DOWNLOAD_REASONS_ORDER.filter((reason) => reasonPaths[reason]?.length);
}
