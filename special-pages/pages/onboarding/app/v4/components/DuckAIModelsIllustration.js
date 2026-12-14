import { h } from 'preact';
import styles from './DuckAIModelsIllustration.module.css';

/** The model names are product names, so they aren't translated. */
const MODELS = [
    { icon: 'v4/chatgpt.svg', name: 'ChatGPT' },
    { icon: 'v4/claude.svg', name: 'Claude' },
    { icon: 'v4/gemma.svg', name: 'Gemma' },
];

/**
 * Dax beside a list of the AI models Duck.ai offers, on a light blue panel. Decorative.
 */
export function DuckAIModelsIllustration() {
    return (
        <div class={styles.panel} aria-hidden="true">
            <div class={styles.card}>
                <img class={styles.dax} src="assets/img/steps/v4/dax.svg" alt="" />
                <ul class={styles.models}>
                    {MODELS.map((model) => (
                        <li key={model.name} class={styles.model}>
                            <img class={styles.icon} src={'assets/img/steps/' + model.icon} alt="" />
                            {model.name}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
