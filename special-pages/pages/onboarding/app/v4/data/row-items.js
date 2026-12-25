/**
 * @typedef {object} RowData
 * @property {'one-time' | 'toggle' | 'theme'} kind
 * @property {import('../../types').SystemValueId} id
 * @property {import('./data-types').RowIcon} icon
 * @property {string} title
 * @property {string} [secondaryText]
 * @property {string} acceptText
 * @property {string} [acceptTextRecall] - Shown if a user chooses to skip that step. If undefined, acceptText is shown.
 */

/** @type {Record<import('../../types').SystemValueId, (t: import('../../types').TranslationFn, platform: ImportMeta['platform']) => RowData>} */
export const settingsRowItems = {
    'default-browser': (t) => ({
        id: 'default-browser',
        icon: 'v3/Browser-Default-Color-24.svg',
        title: t('row_default-browser_title_v3'),
        kind: 'one-time',
        acceptText: t('row_default-browser_accept'),
    }),
    import: (t) => ({
        id: 'import',
        icon: 'v4/import.svg',
        title: t('row_import_title_v3'),
        secondaryText: t('row_import_summary_v3'),
        kind: 'one-time',
        acceptText: t('row_import_accept_v3'),
        acceptTextRecall: t('row_import_accept'),
    }),
    dock: (t, platform) => {
        const title = platform === 'macos' ? t('row_dock_title_v3') : t('row_taskbar_title_v3');
        const acceptText = platform === 'macos' ? t('row_dock_macos_accept') : t('row_dock_accept');
        const secondaryText = platform === 'macos' ? t('row_dock_summary_v3') : t('row_taskbar_summary_v3');

        return {
            id: 'dock',
            icon: 'v4/dock.svg',
            title,
            secondaryText,
            kind: 'one-time',
            acceptText,
        };
    },
    bookmarks: (t) => ({
        id: 'bookmarks',
        icon: 'v4/bookmark.svg',
        title: t('row_bookmarks_title_v3'),
        kind: 'toggle',
        acceptText: t('row_bookmarks_accept'),
    }),
    'session-restore': (t) => ({
        id: 'session-restore',
        icon: 'v4/session-restore.svg',
        title: t('row_session-restore_title_v3'),
        kind: 'toggle',
        acceptText: t('row_session-restore_accept'),
    }),
    'home-shortcut': (t) => ({
        id: 'home-shortcut',
        icon: 'v4/home.svg',
        title: t('row_home-shortcut_title_v3'),
        kind: 'toggle',
        acceptText: t('row_home-shortcut_accept'),
    }),
    theme: (t) => ({
        id: 'theme',
        icon: 'v4/theme.svg',
        title: t('row_theme_title'),
        kind: 'theme',
        acceptText: t('nextButton'),
    }),
    'placebo-ad-blocking': (t) => ({
        id: 'placebo-ad-blocking',
        icon: 'v3/Ads-Blocked-Color-24.svg',
        title: t('row_placebo-ad-blocking_title_v3'),
        secondaryText: t('row_ad-blocking_desc_v3'),
        kind: 'one-time',
        acceptText: t('row_ad-blocking_accept_v3'),
    }),
    'aggressive-ad-blocking': (t) => ({
        id: 'aggressive-ad-blocking',
        icon: 'v3/Ads-Blocked-Color-24.svg',
        title: t('row_aggressive-ad-blocking_title_v3'),
        secondaryText: t('row_ad-blocking_desc_v3'),
        kind: 'one-time',
        acceptText: t('row_ad-blocking_accept_v3'),
    }),
    'youtube-ad-blocking': (t) => ({
        id: 'youtube-ad-blocking',
        icon: 'v3/Ads-Blocked-Color-24.svg',
        title: t('row_youtube-ad-blocking_title_v3'),
        secondaryText: t('row_youtube-ad-blocking_desc_v3'),
        kind: 'one-time',
        acceptText: t('row_youtube-ad-blocking_accept_v3'),
    }),
    'address-bar-mode': (t) => ({
        id: 'address-bar-mode',
        icon: 'v3/Ai-Chat-Color-24.svg',
        title: t('addressBarMode_title'),
        kind: 'toggle',
        acceptText: t('startBrowsing'),
    }),
    'dock-instructions': (t) => ({
        id: 'dock-instructions',
        icon: 'v4/dock.svg',
        title: t('row_dock_title_v3'),
        secondaryText: t('row_dock_summary_v3'),
        kind: 'one-time',
        acceptText: t('row_dock-instructions_accept'),
    }),
    'chrome-extension-install': (t) => ({
        id: 'chrome-extension-install',
        icon: 'v3/Browser-Default-Color-24.svg',
        title: t('getStarted_chromeExtension_label'),
        kind: 'one-time',
        acceptText: t('getStarted_chromeExtension_label'),
    }),
};

/**
 * Merges native's override for one step over the page's definition of it. Row ids this build
 * doesn't know are dropped, so a newer native app can list a row, such as `theme`, without
 * breaking an older page.
 *
 * @template {Record<string, any>} T
 * @param {T} base
 * @param {Partial<T> | null | undefined} override
 * @return {T}
 */
export function mergeStepDefinition(base, override) {
    if (typeof override !== 'object' || override === null) return base;
    const merged = { ...base, ...override };
    if (!Array.isArray(override.rows)) return merged;
    return { ...merged, rows: override.rows.filter((id) => Object.prototype.hasOwnProperty.call(settingsRowItems, id)) };
}
