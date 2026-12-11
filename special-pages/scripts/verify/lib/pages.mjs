import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import integrationConfig from '../../../playwright.config.js';
import { pages as buildJobs } from '../../../pages.mjs';
import { repoRoot } from './checkout.mjs';

/**
 * Declared by each page in `special-pages/pages/<name>/verify.mjs`.
 *
 * @typedef {string} Platform - a `platform` URL value the page's own code accepts
 *
 * @typedef {object} PageConfig
 * @property {Platform[]} platforms - the platforms the page supports; the first is the default.
 *   A page that never reads `platform` lists only 'integration', the build it is served from.
 * @property {Record<string, string>} states - named URL queries; `default` is used when no state is given
 * @property {string} [origin] - origin the page must be served from (default: a local-only origin)
 * @property {string} [mount] - URL path the page's build folder is served at (default: /<name>/)
 * @property {Record<string, { contentType: string, body: string }>} [stubs] - responses for URL paths
 *   on the page's origin that start with the key, instead of files from the build
 *
 * @typedef {object} Page
 * @property {string} name
 * @property {string} origin
 * @property {string} mount
 * @property {Platform[]} platforms
 * @property {Record<string, string>} states
 * @property {Record<string, { contentType: string, body: string }>} stubs
 *
 * @typedef {object} Cell
 * @property {string} id - filesystem-safe and unique per state/platform/theme
 * @property {string|null} stateName - the named state, or null for a raw query
 * @property {string} query - URL query, without platform
 * @property {Platform} platform
 * @property {'light'|'dark'} theme
 */

/** Never resolves (RFC 6761), so a request that escapes routing fails instead of leaving the machine. */
export const LOCAL_ORIGIN = 'https://special-pages.invalid';

export const THEMES = /** @type {const} */ (['light', 'dark']);

/** Proof projects: copies of the integration tests' projects with these names. */
export const PROOF_PROJECTS = ['integration', 'windows', 'macos', 'ios', 'android'];

/** Pages with an integration build, which a browser can open without a native app. */
export function pageNames() {
    return Object.entries(buildJobs)
        .filter(([, jobs]) => jobs.integration)
        .map(([name]) => name)
        .sort();
}

/**
 * @param {string} name
 * @returns {Promise<Page>}
 */
export async function loadPage(name) {
    if (!pageNames().includes(name)) throw new Error(`Unknown page "${name}". Pages: ${pageNames().join(', ')}`);
    const file = join(repoRoot, 'special-pages', 'pages', name, 'verify.mjs');
    if (!existsSync(file)) throw new Error(`special-pages/pages/${name}/verify.mjs is missing; see another page's for the shape`);
    /** @type {PageConfig} */
    const config = (await import(pathToFileURL(file).href)).default;
    if (!config.platforms?.length) throw new Error(`${name}/verify.mjs lists no platforms`);
    if (config.states?.default === undefined) throw new Error(`${name}/verify.mjs has no "default" state`);
    return {
        name,
        origin: config.origin ?? LOCAL_ORIGIN,
        mount: config.mount ?? `/${name}/`,
        platforms: config.platforms,
        states: config.states,
        stubs: config.stubs ?? {},
    };
}

/**
 * A state name from the page's verify.mjs, or a raw URL query ("a=1&b=2"). The platform comes
 * from --platform, so a query that sets it is refused.
 * @param {Page} page
 * @param {string} value
 * @returns {{ stateName: string|null, query: string }}
 */
export function resolveState(page, value) {
    if (Object.prototype.hasOwnProperty.call(page.states, value)) return { stateName: value, query: page.states[value] };
    if (value !== '' && !value.includes('=')) {
        throw new Error(`${page.name} has no state "${value}". States: ${Object.keys(page.states).join(', ')}`);
    }
    const params = new URLSearchParams(value.startsWith('?') ? value.slice(1) : value);
    if (params.has('platform')) throw new Error(`--state "${value}" sets platform; use --platform instead`);
    return { stateName: null, query: params.toString() };
}

/**
 * Splits a comma list and rejects values outside `allowed`.
 * @template {string} T
 * @param {string} value
 * @param {readonly T[]} allowed
 * @param {string} flag
 * @returns {T[]}
 */
export function parseList(value, allowed, flag) {
    const items = value
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
    if (items.length === 0) throw new Error(`--${flag} needs at least one value`);
    for (const item of items) {
        if (!allowed.includes(/** @type {T} */ (item))) throw new Error(`--${flag} ${item} is not one of: ${allowed.join(', ')}`);
    }
    return /** @type {T[]} */ (items);
}

/**
 * @param {{ stateName: string|null, query: string }} state
 * @param {string} platform
 * @param {string} theme
 */
export function cellId(state, platform, theme) {
    const label = state.stateName ?? `${(state.query || 'empty').replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 50)}-${hash(state.query)}`;
    return `${label}__${platform}__${theme}`;
}

/** @param {string} text */
function hash(text) {
    return createHash('sha256').update(text).digest('hex').slice(0, 6);
}

/**
 * @param {{ stateName: string|null, query: string }[]} states
 * @param {Platform[]} platforms
 * @param {('light'|'dark')[]} themes
 * @returns {Cell[]}
 */
export function buildMatrix(states, platforms, themes) {
    /** @type {Cell[]} */
    const cells = [];
    for (const state of states) {
        for (const platform of platforms) {
            for (const theme of themes) {
                cells.push({ id: cellId(state, platform, theme), ...state, platform, theme });
            }
        }
    }
    return cells;
}

/**
 * @param {Page} page
 * @param {Cell} cell
 */
export function cellUrl(page, cell) {
    const url = new URL(page.mount, page.origin);
    url.search = cell.query;
    url.searchParams.set('platform', cell.platform);
    return url.toString();
}

/**
 * @typedef {{ name?: string, use?: Record<string, any> }} SourceProject
 */

/**
 * The integration tests' project for a platform, from special-pages/playwright.config.js. Verify
 * simulates each platform the way they do: device, injectName, platform and browser.
 * @param {string} name - e.g. 'macos'
 * @param {SourceProject[]} [projects]
 * @returns {SourceProject|null}
 */
export function integrationProject(name, projects = /** @type {SourceProject[]} */ (integrationConfig.projects ?? [])) {
    return projects.find((p) => p.name === name) ?? null;
}

/**
 * The project's browser, or Chromium when it wants WebKit and WebKit does not start here.
 * @param {SourceProject|null} project
 * @param {boolean} webkitStarts
 * @returns {'chromium'|'webkit'}
 */
export function browserFor(project, webkitStarts) {
    return project?.use?.defaultBrowserType === 'webkit' && webkitStarts ? 'webkit' : 'chromium';
}

/**
 * Whether the platform's project runs in WebKit.
 * @param {string} platform
 * @param {SourceProject[]} [projects]
 */
export function wantsWebkit(platform, projects) {
    return browserFor(integrationProject(platform, projects), true) === 'webkit';
}

/**
 * Which browser the platforms rendered in, for the evidence notes.
 * @param {string[]} platforms
 * @param {{ browser: unknown, reason: string }} webkit - the launch result
 * @param {SourceProject[]} [projects]
 */
export function browserNote(platforms, webkit, projects) {
    const wanted = platforms.filter((p) => wantsWebkit(p, projects));
    if (!wanted.length) return 'Rendered in Chromium, as special-pages/playwright.config.js does for these platforms.';
    if (webkit.browser)
        return `${wanted.join(', ')} rendered in WebKit and the rest in Chromium, as in special-pages/playwright.config.js.`;
    return `${wanted.join(', ')} rendered in Chromium, not WebKit as in special-pages/playwright.config.js: ${webkit.reason}.`;
}

/**
 * A phone platform takes its project's device; a desktop platform the given viewport.
 * @param {Platform} platform
 * @param {{ width: number, height: number }} desktopViewport
 * @param {SourceProject[]} [projects]
 * @returns {import('@playwright/test').BrowserContextOptions}
 */
export function contextOptions(platform, desktopViewport, projects) {
    const use = integrationProject(platform, projects)?.use;
    if (use?.isMobile) {
        const { defaultBrowserType, injectName, platform: _, ...device } = use;
        return device;
    }
    return { viewport: desktopViewport, deviceScaleFactor: 1 };
}

/**
 * A proof project: the integration tests' project of the same name, in the browser `browserFor` picks.
 * @param {string} name
 * @param {boolean} webkitStarts
 * @param {SourceProject[]} [projects]
 */
export function proofProject(name, webkitStarts, projects) {
    const source = integrationProject(name, projects);
    if (!source?.use) throw new Error(`special-pages/playwright.config.js has no "${name}" project for proofs to copy`);
    const { defaultBrowserType, ...use } = source.use;
    return { name, use: { ...use, browserName: browserFor(source, webkitStarts) } };
}

/**
 * The `platform` URL value for a page in a proof project, or null when the page does not support it.
 * A page that only lists 'integration' ignores `platform`, so it runs in the integration project.
 * @param {string[]} supported - the page's platforms
 * @param {string} platform - the project's `use.platform`
 * @param {string} projectName
 * @returns {string|null}
 */
export function urlPlatform(supported, platform, projectName) {
    if (supported.includes(platform)) return platform;
    if (projectName === 'integration' && supported.includes('integration')) return 'integration';
    return null;
}
