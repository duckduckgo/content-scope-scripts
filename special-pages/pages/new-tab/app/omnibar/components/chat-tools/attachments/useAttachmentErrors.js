import { useEffect, useState } from 'preact/hooks';
import { rankAttachmentErrors } from './attachmentErrors.js';

/** @param {import('./attachmentErrors.js').AttachmentErrorCondition[]} conditions */
export function useAttachmentErrors(conditions) {
    const [previous, setPrevious] = useState(/** @type {import('./attachmentErrors.js').RankedAttachmentError[]} */ ([]));
    const [, update] = useState(0);
    const now = performance.now();
    const ranked = rankAttachmentErrors(previous, conditions, now);
    if (ranked !== previous) setPrevious(ranked);

    const nextExpiry = Math.min(...ranked.map(({ expiresAt }) => expiresAt).filter((expiresAt) => expiresAt > now));
    useEffect(() => {
        if (!Number.isFinite(nextExpiry)) return;
        const timer = setTimeout(() => update((value) => value + 1), Math.max(1, Math.ceil(nextExpiry - performance.now())));
        return () => clearTimeout(timer);
    }, [nextExpiry]);

    return ranked;
}
