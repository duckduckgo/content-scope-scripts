// `page` picks the first step (withFirst in app/settings.js).
/** @type {import('../../scripts/verify/lib/pages.mjs').PageConfig} */
export default {
    // Matches withPlatformName in app/settings.js.
    platforms: ['macos', 'windows', 'ios', 'android'],
    states: {
        // The welcome step advances itself, so this settles on getStarted.
        default: '',
        'make-default': 'page=makeDefaultSingle',
        'system-settings': 'page=systemSettings',
        customize: 'page=customize',
        'address-bar-mode': 'page=addressBarMode',
    },
};
