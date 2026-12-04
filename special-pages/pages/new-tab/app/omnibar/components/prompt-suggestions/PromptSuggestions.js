import { h } from 'preact';
import cn from 'classnames';
import { IdeaIcon } from '../suggested-prompts/SuggestedPromptsIcons.js';
import suggestedPromptsStyles from '../suggested-prompts/SuggestedPrompts.module.css';
import styles from './PromptSuggestions.module.css';

/**
 * @typedef {import('../../../../types/new-tab.js').PromptSuggestion} PromptSuggestion
 */

/**
 * A row of chips that fill the composer with a native-provided prompt. Clicking never sends.
 *
 * @param {object} props
 * @param {PromptSuggestion[]} props.chips
 * @param {(chip: PromptSuggestion) => void} props.onSelect
 * @param {import('preact').Ref<HTMLDivElement>} [props.containerRef]
 */
export function PromptSuggestions({ chips, onSelect, containerRef }) {
    return (
        <div ref={containerRef} class={styles.root}>
            {chips.map((chip) => (
                <button
                    key={chip.id}
                    type="button"
                    class={cn(suggestedPromptsStyles.chip, styles.chip)}
                    data-prompt-suggestion-id={chip.id}
                    onClick={() => onSelect(chip)}
                >
                    <IdeaIcon class={suggestedPromptsStyles.chipIcon} aria-hidden="true" />
                    <span>{chip.label}</span>
                </button>
            ))}
        </div>
    );
}
