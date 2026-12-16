import { h } from 'preact';
import { useRef } from 'preact/hooks';
import { Button } from './Button';
import { Container } from './Container';
import styles from './ChoiceContent.module.css';

/**
 * Bottom bubble content for steps that ask one yes/no question: an illustration, then a decline and an accept button.
 *
 * @param {object} props
 * @param {import('preact').ComponentChild} props.illustration
 * @param {string} props.declineLabel
 * @param {string} props.acceptLabel
 * @param {(accepted: boolean) => void} props.choose - called once, on the first press of either button
 */
export function ChoiceContent({ illustration, declineLabel, acceptLabel, choose }) {
    const chosen = useRef(false);

    /** @param {boolean} accepted */
    const press = (accepted) => {
        if (chosen.current) return;
        chosen.current = true;
        choose(accepted);
    };

    return (
        <Container>
            <div class={styles.illustration}>{illustration}</div>
            <div class={styles.buttons}>
                <Button variant="secondary" class={styles.decline} onClick={() => press(false)}>
                    {declineLabel}
                </Button>
                <Button class={styles.accept} onClick={() => press(true)}>
                    {acceptLabel}
                </Button>
            </div>
        </Container>
    );
}
