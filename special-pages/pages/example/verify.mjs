/** @type {import('../../scripts/verify/lib/pages.mjs').PageConfig} */
export default {
    // Matches isAllowed in src/inline.js.
    platforms: ['integration', 'windows', 'apple'],
    states: {
        default: '',
        components: 'display=components',
    },
};
