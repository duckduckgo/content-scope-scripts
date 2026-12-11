import { h } from 'preact';
import { IdeaIcon } from '../suggested-prompts/SuggestedPromptsIcons.js';
import styles from './ContextualPrompts.module.css';

/**
 * @typedef {import('../../../../types/new-tab.js').PromptSuggestion} ContextualPrompt
 */

/**
 * A row of chips that fill the composer with a native-provided prompt. Clicking never sends.
 *
 * @param {object} props
 * @param {ContextualPrompt[]} props.chips
 * @param {(chip: ContextualPrompt) => void} props.onSelect
 * @param {import('preact').Ref<HTMLDivElement>} [props.containerRef]
 */
export function ContextualPrompts({ chips, onSelect, containerRef }) {
    return (
        <div ref={containerRef} class={styles.root}>
            {chips.map((chip) => (
                <button key={chip.id} type="button" class={styles.chip} data-contextual-prompt-id={chip.id} onClick={() => onSelect(chip)}>
                    <IdeaIcon class={styles.chipIcon} aria-hidden="true" />
                    <span>{chip.label}</span>
                </button>
            ))}
        </div>
    );
}
