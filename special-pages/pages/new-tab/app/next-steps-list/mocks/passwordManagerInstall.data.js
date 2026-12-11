/**
 * What the browser adds to the `passwordManagerInstall` card, selected with `?pm-install=<name>`.
 *
 * @type {Record<string, Pick<import("../../../types/new-tab").NextStepsCards[number], 'replacements' | 'iconUri'>>}
 */
export const passwordManagerInstallExamples = {
    onePassword: {
        replacements: { extensionName: '1Password', browserName: 'Chrome' },
        iconUri: 'https://staticcdn.duckduckgo.com/d5c04536-5379-4709-8d19-d13fdd456ff6/extensions/onepassword-80.png',
    },
    bitwarden: {
        replacements: { extensionName: 'Bitwarden', browserName: 'Firefox' },
        iconUri: 'https://staticcdn.duckduckgo.com/d5c04536-5379-4709-8d19-d13fdd456ff6/extensions/bitwarden-80.png',
    },
    broken_icon: {
        replacements: { extensionName: 'Bitwarden', browserName: 'Firefox' },
        iconUri: './icons/does-not-exist.png',
    },
    no_icon: {
        replacements: { extensionName: 'Bitwarden', browserName: 'Firefox' },
    },
};
