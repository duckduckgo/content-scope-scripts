import { h } from 'preact';
import { useEffect, useState } from 'preact/hooks';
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

    // Captured once, so a config update mid-flow can't undo the colour the user picked
    const [startVariant] = useState(() => {
        const customize = globalState.stepDefinitions.customize;
        const variant = customize?.id === 'customize' ? customize.themeVariant : undefined;
        return variant && THEME_VARIANTS.includes(variant) ? variant : undefined;
    });

    // Starts the page on the browser's colour; the theme row's picks change it from there
    useEffect(() => {
        if (startVariant) document.body.dataset.themeVariant = startVariant;
    }, [startVariant]);

    const { activeStep, exiting } = globalState;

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
