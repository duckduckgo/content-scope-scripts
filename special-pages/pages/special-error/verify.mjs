// `errorId` picks an entry in src/sampleData.js.
/** @type {import('../../scripts/verify/lib/pages.mjs').PageConfig} */
export default {
    // Matches withPlatformName in app/settings.js.
    platforms: ['macos', 'windows', 'ios', 'android'],
    states: {
        default: 'errorId=ssl.invalid',
        phishing: 'errorId=phishing',
        malware: 'errorId=malware',
        scam: 'errorId=scam',
    },
};
