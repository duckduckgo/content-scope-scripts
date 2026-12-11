// States are URL parameters read by app/mock-transport.js.
/** @type {import('../../scripts/verify/lib/pages.mjs').PageConfig} */
export default {
    // Matches withPlatformName in app/settings.js.
    platforms: ['macos', 'windows'],
    states: {
        default: '',
        'ai-mode': 'omnibar.mode=ai&omnibar.enableAi=true',
        'customizer-open': 'autoOpen=true',
        'protections-activity': 'protections_feed=activity',
    },
};
