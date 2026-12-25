import { useContext, useEffect } from 'preact/hooks';
import { OmnibarContext } from '../OmnibarProvider.js';
import { useChipRowReservedHeight } from '../useReservedHeight.js';
import { contextualPromptSet } from './contextualPromptSet.js';

/**
 * @typedef {import('../../../../types/new-tab.js').PromptSuggestion} ContextualPrompt
 * @typedef {import('../../../../types/new-tab.js').PromptSuggestionSet} PromptSuggestionSet
 */

/**
 * Which row of contextual prompts the composer shows, if any, and what a click on one does: it fills the composer
 * without sending, and reports the click to native.
 *
 * @param {object} params
 * @param {Parameters<typeof contextualPromptSet>[0]} params.composer - What the composer holds, which picks the set.
 * @param {{ current: HTMLTextAreaElement | null }} params.textareaRef
 * @param {{ current: HTMLElement | null }} params.omnibarRef - The row's reserved height is measured from its bottom.
 * @param {{ current: HTMLElement | null }} params.containerRef - Re-measured on resize.
 * @param {(value: string) => void} params.onChange - Puts text in the composer.
 * @param {(origin: { set: PromptSuggestionSet, id: string }) => void} params.onSelect
 * @param {(height: number) => void} params.onReservedHeightChange - Room the row needs below the omnibar. 0 while it is hidden.
 */
export function useContextualPrompts({ composer, textareaRef, omnibarRef, containerRef, onChange, onSelect, onReservedHeightChange }) {
    const { state, contextualPromptsShown, contextualPromptClicked } = useContext(OmnibarContext);
    const blocksPrompt = state.config?.usageLimits?.blocksPrompt === true;

    const set = contextualPromptSet(composer);
    const chips = set ? (state.config?.promptSuggestions?.[set] ?? []) : [];
    const shownSet = !blocksPrompt && chips.length > 0 ? set : null;

    useEffect(() => {
        if (shownSet) contextualPromptsShown(shownSet);
    }, [shownSet, contextualPromptsShown]);

    const chipRowRef = useChipRowReservedHeight(shownSet !== null, omnibarRef, containerRef, onReservedHeightChange);

    /** @param {ContextualPrompt} chip */
    const handleSelect = (chip) => {
        if (!shownSet) return;
        onChange(chip.text);
        onSelect({ set: shownSet, id: chip.id });
        contextualPromptClicked({ set: shownSet, id: chip.id });
        const start = chip.selection?.start ?? chip.text.length;
        const end = chip.selection ? start + chip.selection.length : start;
        // Defer until the controlled value commits, else the selection is lost.
        queueMicrotask(() => {
            textareaRef.current?.focus();
            textareaRef.current?.setSelectionRange(start, end);
        });
    };

    return { shown: shownSet !== null, chips, chipRowRef, handleSelect };
}
