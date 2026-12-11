// `stateId` picks an entry in app/sampleData.js.
/** @type {import('../../scripts/verify/lib/pages.mjs').PageConfig} */
export default {
    // Matches withPlatformName in app/settings.js.
    platforms: ['macos', 'windows'],
    states: {
        default: 'stateId=loaded',
        loading: 'stateId=loading',
        'update-ready': 'stateId=updateReady',
        'critical-update-ready': 'stateId=criticalUpdateReady',
        'update-error': 'stateId=updateError',
    },
};
