import { h } from 'preact';
import { useId, useRef, useState } from 'preact/hooks';
import { knownReasons } from '../../paths.js';
import { useGlobalState } from '../../global';
import { useTypedTranslation } from '../../types';
import { Button } from './Button';
import { Container } from './Container';
import styles from './DownloadReasonContent.module.css';

/**
 * Bottom bubble content for the downloadReason step: one card per reason native sent, in the page's order.
 * Next stays off until a card is picked, then adds that reason's steps and moves on.
 *
 * @param {object} props
 * @param {(reason: import('../../types').DownloadReason) => void} props.chooseDownloadReason
 * @param {() => void} props.advance
 */
export function DownloadReasonContent({ chooseDownloadReason, advance }) {
    const { t } = useTypedTranslation();
    const { reasonPaths } = useGlobalState();
    const name = useId();
    const [picked, setPicked] = useState(/** @type {import('../../types').DownloadReason | null} */ (null));
    const chosen = useRef(false);

    const reasons = knownReasons(reasonPaths);
    const selected = reasons.find((reason) => reason === picked);

    const next = () => {
        if (!selected || chosen.current) return;
        chosen.current = true;
        chooseDownloadReason(selected);
        advance();
    };

    return (
        <Container>
            <div role="radiogroup" aria-label={t('downloadReason_title')} class={styles.reasons}>
                {reasons.map((reason) => (
                    <label key={reason} class={styles.reason}>
                        <input
                            type="radio"
                            name={name}
                            value={reason}
                            checked={reason === selected}
                            onChange={() => setPicked(reason)}
                            class={styles.input}
                        />
                        <img class={styles.icon} src={`assets/img/v4/reasons/${reason}.svg`} alt="" />
                        <span class={styles.label}>{t(`downloadReason_${reason}`)}</span>
                    </label>
                ))}
            </div>
            <Button class={styles.next} disabled={!selected} onClick={next}>
                {t('nextButton')}
            </Button>
        </Container>
    );
}
