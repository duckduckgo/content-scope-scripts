import { h } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import styles from './App.module.css';
import { useGlobalDispatch, useGlobalState } from '../global';
import { useEnv } from '../../../../shared/components/EnvironmentProvider';
import { usePlatformName } from '../shared/components/SettingsProvider';
import { ErrorBoundary } from '../../../../shared/components/ErrorBoundary';
import { Fallback } from '../shared/components/Fallback';
import { Background } from './components/Background.js';
import { SingleStep } from './components/SingleStep';
import { THEME_VARIANTS } from '../types';

/**
 * @param {object} props
 * @param {import("preact").ComponentChild} props.children
 */
export function App({ children }) {
    const { debugState, isDarkMode } = useEnv();
    const platformName = usePlatformName();
    const globalState = useGlobalState();
    const dispatch = useGlobalDispatch();

    const { activeStep, activeRow, exiting } = globalState;

    const customize = globalState.stepDefinitions.customize;
    const sentVariant = customize?.id === 'customize' ? customize.themeVariant : undefined;
    const browserVariant = sentVariant && THEME_VARIANTS.includes(sentVariant) ? sentVariant : undefined;

    // Native sends the browser's colour in init or in a config update. The page follows it until
    // the theme row shows; from then the row owns the colour, so an update can't undo a pick.
    const rowOwnsColour = useRef(false);
    const themeRowIndex = customize?.id === 'customize' ? customize.rows.indexOf('theme') : -1;
    if (activeStep === 'customize' && themeRowIndex !== -1 && activeRow >= themeRowIndex) {
        rowOwnsColour.current = true;
    }

    useEffect(() => {
        if (browserVariant && !rowOwnsColour.current) document.body.dataset.themeVariant = browserVariant;
    }, [browserVariant]);

    const didCatch = ({ error }) => {
        const message = error?.message || 'unknown';
        dispatch({ kind: 'error-boundary', error: { message, id: activeStep } });
    };

    return (
        <main
            class={isDarkMode ? 'theme-dark' : 'theme-light'}
            data-theme={isDarkMode ? 'dark' : 'light'}
            data-platform-name={platformName || 'macos'}
            data-app-version="v4"
        >
            <Background />
            {debugState && <Debug state={globalState} />}
            <div class={styles.container} data-current={activeStep} data-exiting={String(exiting)}>
                <ErrorBoundary didCatch={didCatch} fallback={<Fallback />}>
                    <SingleStep />
                </ErrorBoundary>
            </div>
            {children}
        </main>
    );
}

/**
 * @param {object} props
 * @param {import('../types').GlobalState} props.state
 */
function Debug(props) {
    const { order, step, exiting, activeStep, nextStep } = props.state;
    const debugData = { order, step, exiting, activeStep, nextStep };

    return (
        <div style={{ position: 'absolute', top: 0, right: 0, overflowY: 'scroll', height: '100vh', zIndex: 10000, pointerEvents: 'none' }}>
            <pre>
                <code>{JSON.stringify(debugData, null, 2)}</code>
            </pre>
        </div>
    );
}
