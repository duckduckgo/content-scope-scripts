// Served from the YouTube embed origin, as in integration-tests/duck-player.js, with the embed stubbed.
/** @type {import('../../scripts/verify/lib/pages.mjs').PageConfig} */
export default {
    // Matches withPlatformName in app/settings.js.
    platforms: ['macos', 'windows', 'ios', 'android'],
    origin: 'https://www.youtube-nocookie.com',
    mount: '/',
    stubs: {
        '/embed/': {
            contentType: 'text/html',
            body: '<html><body style="margin:0;height:100%;background:#000;color:#fff;display:grid;place-items:center;font:16px sans-serif">Video placeholder</body></html>',
        },
    },
    states: {
        default: 'videoID=123',
        'age-restricted': 'videoID=123&customError=enabled&youtubeError=age-restricted',
        'sign-in-required': 'videoID=123&customError=enabled&youtubeError=sign-in-required',
        'no-embed': 'videoID=123&customError=enabled&youtubeError=no-embed',
        'invalid-video': '',
    },
};
