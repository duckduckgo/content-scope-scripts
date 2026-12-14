import { h } from 'preact';
import { useId, useRef, useState } from 'preact/hooks';
import { useTypedTranslation } from '../../types';
import { Button } from './Button';
import { Container } from './Container';
import styles from './AIModelContent.module.css';

/**
 * Bottom bubble content for the aiModel step: one radio card per model, with `chatgpt` picked to start, else the first.
 * Next sends the pick, the starting one included, then moves on.
 *
 * @param {object} props
 * @param {import('../../../types/onboarding.ts').AIModel[]} props.models - only ids in AI_MODEL_IDS
 * @param {(model: string) => void} props.setAiModel
 * @param {() => void} props.advance
 */
export function AIModelContent({ models, setAiModel, advance }) {
    const { t } = useTypedTranslation();
    const name = useId();
    const [picked, setPicked] = useState(() => (models.find((model) => model.id === 'chatgpt') ?? models[0])?.id);
    const sent = useRef(false);

    const next = () => {
        if (sent.current) return;
        sent.current = true;
        if (picked) setAiModel(picked);
        advance();
    };

    return (
        <Container>
            <div role="radiogroup" aria-label={t('aiModel_title')} class={styles.models}>
                {models.map((model) => (
                    <label key={model.id} class={styles.model}>
                        <input
                            type="radio"
                            name={name}
                            value={model.id}
                            checked={model.id === picked}
                            onChange={() => setPicked(model.id)}
                            class={styles.input}
                        />
                        <img class={styles.icon} src={`assets/img/steps/v4/${model.id}.svg`} alt="" />
                        <span class={styles.name}>{model.name}</span>
                        <svg class={styles.radio} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                            <circle class={styles.radioOff} cx="12" cy="12" r="11.25" stroke-width="1.5" />
                            <path class={styles.radioOn} d={CHECKED_RADIO} />
                        </svg>
                    </label>
                ))}
            </div>
            <Button class={styles.next} onClick={next}>
                {t('nextButton')}
            </Button>
        </Container>
    );
}

/** The design's checked radio: a filled circle with the check cut out, so the card shows through it. */
const CHECKED_RADIO =
    'M12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0ZM17.6113 7.51562C17.1228 7.06779 16.3629 7.10032 15.915 7.58887L10.2432 13.7773L8.12207 11.2314C7.69777 10.7224 6.94073 10.6539 6.43164 11.0781C5.92259 11.5024 5.85407 12.2594 6.27832 12.7686L9.27832 16.3682C9.49998 16.6342 9.82573 16.7916 10.1719 16.7998C10.518 16.8079 10.851 16.6663 11.085 16.4111L17.6846 9.21094C18.1323 8.72251 18.0995 7.9635 17.6113 7.51562Z';
