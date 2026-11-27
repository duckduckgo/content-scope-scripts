/**
 * Hostnames match after dropping one leading `www.`. A site URL with a path, such as `https://www.bbc.com/news`,
 * also needs the favorite's path to sit under it.
 */

/**
 * @param {string} url
 * @returns {{ host: string, path: string } | null}
 */
function urlKey(url) {
    try {
        const { hostname, pathname } = new URL(url);
        return { host: hostname.replace(/^www\./, ''), path: pathname.replace(/\/+$/, '') };
    } catch {
        return null;
    }
}

/**
 * @param {import('../../../types/onboarding.ts').TopSitesPickerSite[]} sites
 * @param {string[]} existingFavorites
 * @returns {string[]} the ids of the sites that are already favorites
 */
export function existingSiteIds(sites, existingFavorites) {
    const existing = existingFavorites.map(urlKey).filter((key) => key !== null);
    return sites
        .filter((site) => {
            const key = urlKey(site.url);
            if (key === null) return false;
            return existing.some(
                (favorite) => favorite.host === key.host && (favorite.path === key.path || favorite.path.startsWith(key.path + '/')),
            );
        })
        .map((site) => site.id);
}
