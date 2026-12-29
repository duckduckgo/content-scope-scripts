import { h, Fragment } from 'preact';
import { useState } from 'preact/hooks';
import { useTypedTranslation } from '../../types';
import { usePlatformName } from '../../shared/components/SettingsProvider';
import { Switch } from '../../../../../shared/components/Switch/Switch.js';
import { useEnv } from '../../../../../shared/components/EnvironmentProvider.js';
import { Button } from './Button';
import { Container } from './Container';
import styles from './ToggleListContent.module.css';

/**
 * @typedef {object} ToggleRow
 * @property {string} id
 * @property {import('../data/data-types').RowIcon} icon
 * @property {string} title
 * @property {string} [subtitle]
 * @property {boolean} initial - the value the switch starts at
 * @property {(enabled: boolean) => void} onChange - called on every flip, with the new value
 * @property {string} [dependsOn] - id of the row this one sits under: shown only while that row is on, and turned off with it
 *   (native clears the dependent setting itself, so no message is sent for it)
 */

/**
 * Bottom bubble content for steps that show a list of switches, each applied as soon as it's flipped, then Next.
 *
 * @param {object} props
 * @param {ToggleRow[]} props.rows
 * @param {string} [props.footnote] - small print under the list
 * @param {() => void} props.advance
 */
export function ToggleListContent({ rows, footnote, advance }) {
    const { t } = useTypedTranslation();
    const { isDarkMode } = useEnv();
    const platformName = /** @type {'macos'|'windows'} */ (usePlatformName());
    const [checked, setChecked] = useState(() => Object.fromEntries(rows.map((row) => [row.id, row.initial])));

    /**
     * @param {ToggleRow} row
     * @param {boolean} enabled
     */
    const flip = (row, enabled) => {
        setChecked((prev) => {
            const next = { ...prev, [row.id]: enabled };
            if (!enabled) {
                for (const dependent of rows) {
                    if (dependent.dependsOn === row.id) next[dependent.id] = false;
                }
            }
            return next;
        });
        row.onChange(enabled);
    };

    const visibleRows = rows.filter((row) => !row.dependsOn || checked[row.dependsOn]);

    return (
        <Container>
            <div class={styles.rows}>
                {visibleRows.map((row, index) => (
                    <Fragment key={row.id}>
                        {index > 0 && <div class={styles.divider} />}
                        <div class={styles.row} data-testid="ToggleRow" data-id={row.id}>
                            <img class={styles.icon} src={'assets/img/steps/' + row.icon} alt="" />
                            <div class={styles.text}>
                                <p class={styles.title}>{row.title}</p>
                                {row.subtitle && <p class={styles.subtitle}>{row.subtitle}</p>}
                            </div>
                            <Switch
                                ariaLabel={row.title}
                                pending={false}
                                checked={checked[row.id]}
                                onChecked={() => flip(row, true)}
                                onUnchecked={() => flip(row, false)}
                                platformName={platformName}
                                theme={isDarkMode ? 'dark' : 'light'}
                            />
                        </div>
                    </Fragment>
                ))}
            </div>
            {footnote && <p class={styles.footnote}>{footnote}</p>}
            <Button size="wide" onClick={advance}>
                {t('nextButton')}
            </Button>
        </Container>
    );
}
