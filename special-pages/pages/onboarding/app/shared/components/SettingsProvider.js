import { h, createContext } from 'preact';
import { useContext, useMemo } from 'preact/hooks';

/**
 * @typedef {object} SettingsContextValue
 * @property {{name: ImportMeta['platform']}|undefined} [platform]
 * @property {'title'|null} typingEffect
 * @property {import('../../types.js').ThemeVariant} [themeVariant]
 */

const SettingsContext = createContext(/** @type {SettingsContextValue} */ ({}));

/**
 * @param {object} params
 * @param {{name: ImportMeta['platform']}} [params.platform]
 * @param {'title'|null} [params.typingEffect]
 * @param {import('../../types.js').ThemeVariant} [params.themeVariant]
 * @param {import("preact").ComponentChild} params.children
 */
export function SettingsProvider({ platform, typingEffect = 'title', themeVariant = 'default', children }) {
    const value = useMemo(() => ({ platform, typingEffect, themeVariant }), [platform, typingEffect, themeVariant]);
    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function usePlatformName() {
    return useContext(SettingsContext).platform?.name;
}

/**
 * @returns {'title'|null}
 */
export function useTypingEffect() {
    return useContext(SettingsContext).typingEffect;
}

/**
 * @returns {import('../../types.js').ThemeVariant}
 */
export function useInitialThemeVariant() {
    return useContext(SettingsContext).themeVariant ?? 'default';
}
