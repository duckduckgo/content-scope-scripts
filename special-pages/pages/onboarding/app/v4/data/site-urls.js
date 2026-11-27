/**
 * Picks each picker site's URL for the user's region and language: the `urlByRegion` entry for `init.region` first,
 * then `urlTemplate` filled with the two-letter language code, then `url`.
 */

/** @typedef {import('../../../types/onboarding.ts').TopSitesPickerSite} TopSitesPickerSite */

/**
 * @param {TopSitesPickerSite} site
 * @param {{ locale?: string | null, region?: string | null }} where
 * @returns {string}
 */
export function resolveSiteUrl(site, { locale, region }) {
    const regionUrl = region ? site.urlByRegion?.[region.toUpperCase()] : undefined;
    if (regionUrl) return regionUrl;

    const language = locale?.toLowerCase() ?? '';
    if (site.urlTemplate && /^[a-z]{2}$/.test(language)) {
        return site.urlTemplate.replace('{locale}', language);
    }

    return site.url;
}

/**
 * @param {TopSitesPickerSite[]} sites
 * @param {{ locale?: string | null, region?: string | null }} where
 * @returns {TopSitesPickerSite[]}
 */
export function resolveSiteUrls(sites, where) {
    return sites.map((site) => {
        const url = resolveSiteUrl(site, where);
        return url === site.url ? site : { ...site, url };
    });
}
