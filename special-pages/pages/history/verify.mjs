// States are URL parameters read by app/mocks/mock-transport.js.
/** @type {import('../../scripts/verify/lib/pages.mjs').PageConfig} */
export default {
    // Matches withPlatformName in app/Settings.js.
    platforms: ['macos', 'windows'],
    states: {
        default: '',
        empty: 'history=0',
        'many-items': 'history=150',
        search: 'q=example',
    },
};
