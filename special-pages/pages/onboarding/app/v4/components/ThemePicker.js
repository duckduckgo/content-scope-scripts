import { h } from 'preact';
import { useRef } from 'preact/hooks';
import { THEME_VARIANTS, useTypedTranslation } from '../../types';
import styles from './ThemePicker.module.css';

/**
 * @typedef {import('../../types').ThemeVariant} ThemeVariant
 */

/**
 * @param {object} props
 * @param {string} props.labelledBy
 * @param {ThemeVariant} props.value
 * @param {(variant: ThemeVariant) => void} props.onChange
 * @param {boolean} [props.disabled]
 */
export function ThemePicker({ labelledBy, value, onChange, disabled = false }) {
    const { t } = useTypedTranslation();
    /** @type {import('preact').RefObject<HTMLDivElement>} */
    const groupRef = useRef(null);

    /** @param {KeyboardEvent} e */
    const onKeyDown = (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const index = THEME_VARIANTS.indexOf(value);
        const next = THEME_VARIANTS[(index + step + THEME_VARIANTS.length) % THEME_VARIANTS.length];
        if (!next) return;
        onChange(next);
        const target = groupRef.current?.querySelector(`button[data-variant="${next}"]`);
        if (target instanceof HTMLElement) target.focus();
    };

    return (
        <div ref={groupRef} class={styles.group} role="radiogroup" aria-labelledby={labelledBy} onKeyDown={onKeyDown}>
            {THEME_VARIANTS.map((variant) => {
                const checked = variant === value;
                return (
                    <button
                        key={variant}
                        type="button"
                        role="radio"
                        class={styles.option}
                        data-variant={variant}
                        aria-checked={checked}
                        aria-label={t(`theme_variant_${variant}`)}
                        tabIndex={checked ? 0 : -1}
                        disabled={disabled}
                        onClick={() => onChange(variant)}
                    >
                        <span class={styles.primary}>
                            <span class={styles.secondary}>
                                <span class={styles.accent} />
                            </span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
