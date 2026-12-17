import { useLayoutEffect, useRef } from 'preact/hooks';

/**
 * Reports how far the element hangs below its (negative) top margin, so the page can keep that much room under it.
 * Reports 0 once disabled or unmounted.
 *
 * @param {boolean} enabled
 * @param {(height: number) => void} onChange
 */
export function useReservedHeight(enabled, onChange) {
    const ref = useRef(/** @type {HTMLDivElement|null} */ (null));

    useLayoutEffect(() => {
        const element = ref.current;
        if (!enabled || !element) return;
        const report = () => onChange(Math.max(0, element.offsetHeight + parseFloat(getComputedStyle(element).marginTop)));
        report();
        const observer = new ResizeObserver(report);
        observer.observe(element);
        return () => {
            observer.disconnect();
            onChange(0);
        };
    }, [enabled, onChange]);

    return ref;
}

/**
 * Reports how far the chip row reaches below `anchorRef`, plus the margin `.popup` keeps under it, so the page can keep
 * that much room under the anchor. The anchor's own box ignores the room it gets, so reporting cannot feed back.
 * Reports 0 once disabled or unmounted.
 *
 * @param {boolean} enabled
 * @param {{ current: HTMLElement | null }} anchorRef
 * @param {{ current: HTMLElement | null }} containerRef - Re-measured on resize: content added above the row moves it without resizing it.
 * @param {(height: number) => void} onChange
 */
export function useChipRowReservedHeight(enabled, anchorRef, containerRef, onChange) {
    const ref = useRef(/** @type {HTMLDivElement|null} */ (null));

    useLayoutEffect(() => {
        const element = ref.current;
        const anchor = anchorRef.current;
        if (!enabled || !element || !anchor) return;
        const popupMargin = 3;
        const report = () =>
            onChange(Math.max(0, element.getBoundingClientRect().bottom - anchor.getBoundingClientRect().bottom + popupMargin));
        report();
        const observer = new ResizeObserver(report);
        observer.observe(element);
        if (containerRef.current) observer.observe(containerRef.current);
        return () => {
            observer.disconnect();
            onChange(0);
        };
    }, [enabled, anchorRef, containerRef, onChange]);

    return ref;
}
