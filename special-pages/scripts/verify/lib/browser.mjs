import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { webkit } from '@playwright/test';
import { contextOptions, LOCAL_ORIGIN } from './pages.mjs';

/**
 * @typedef {import('@playwright/test').Browser} Browser
 * @typedef {import('@playwright/test').BrowserContext} BrowserContext
 * @typedef {import('./pages.mjs').Page} Page
 * @typedef {{ status: string, url: string, type: string }} RequestError
 *
 * @typedef {object} Capture
 * @property {Buffer} png
 * @property {unknown[]} outgoing - messages the page sent to (simulated) native
 * @property {string[]} pageErrors - uncaught exceptions
 * @property {string[]} consoleErrors
 * @property {RequestError[]} requestErrors - failed requests, once per URL
 * @property {string[]} blocked - requests to other origins, refused
 * @property {string} text - the start of the page's visible text
 * @property {number} height - final viewport height, grown to fit inner scrollers
 *
 * @typedef {object} Diff
 * @property {Buffer} png - after, dimmed, with changed pixels in red
 * @property {number} changedPixels
 * @property {boolean} sameSize
 */

/** Resource types a page cannot work without. Other failures (e.g. a fixture's missing favicon) are warnings. */
const CRITICAL_RESOURCES = ['document', 'script', 'stylesheet', 'font'];
const MAX_HEIGHT = 8000;
export const FIXED_TIME = new Date('2026-01-15T12:00:00Z');
/** Context options that make renders repeatable: no motion, and dates in one timezone and locale. */
export const STABLE_CONTEXT = /** @type {const} */ ({ reducedMotion: 'reduce', timezoneId: 'UTC', locale: 'en-US' });
/** How far the clock runs after load. Covers the mocks' artificial delays; longer ones need a state parameter. */
const SETTLE_MS = 5000;

/**
 * Maps a request path to a file inside root, or null when it would escape root.
 * @param {string} root - absolute directory
 * @param {string} urlPath - pathname from the request URL
 * @returns {string|null}
 */
export function resolveInside(root, urlPath) {
    let decoded;
    try {
        decoded = decodeURIComponent(urlPath);
    } catch {
        return null;
    }
    const absoluteRoot = resolve(root);
    const target = resolve(absoluteRoot, '.' + decoded.replaceAll('\\', '/'));
    if (target !== absoluteRoot && !target.startsWith(absoluteRoot + sep)) return null;
    return target;
}

/**
 * @typedef {{ kind: 'file', path: string } | { kind: 'stub', contentType: string, body: string } | { kind: 'forbidden' } | { kind: 'blocked' }} RouteTarget
 */

/**
 * What answers one request. The local origin serves the whole pages folder; a page with its own
 * origin is served at its mount there, after its stubs. Any other origin is refused.
 * @param {Page[]} pages
 * @param {string} pagesDir - the build's integration pages folder
 * @param {URL} url
 * @returns {RouteTarget}
 */
export function routeTarget(pages, pagesDir, url) {
    const owner = pages.find((p) => p.origin === url.origin && p.origin !== LOCAL_ORIGIN && url.pathname.startsWith(p.mount));
    if (owner) {
        const stub = Object.entries(owner.stubs).find(([prefix]) => url.pathname.startsWith(prefix));
        if (stub) return { kind: 'stub', ...stub[1] };
        const path = resolveInside(join(pagesDir, owner.name), '/' + url.pathname.slice(owner.mount.length));
        return path ? { kind: 'file', path } : { kind: 'forbidden' };
    }
    if (url.origin !== LOCAL_ORIGIN) return { kind: 'blocked' };
    const path = resolveInside(pagesDir, url.pathname);
    return path ? { kind: 'file', path } : { kind: 'forbidden' };
}

/**
 * Adds `<base href>` as the first element of the head, so relative URLs resolve against `href`.
 * @param {string} html
 * @param {string} href
 */
export function withBase(html, href) {
    const tag = `<base href="${href.replaceAll('"', '%22')}">`;
    const head = /<head[^>]*>/i.exec(html);
    return head ? html.slice(0, head.index + head[0].length) + tag + html.slice(head.index + head[0].length) : tag + html;
}

/**
 * Serves a build through Playwright routing, so there is no server or port.
 * @param {BrowserContext} context
 * @param {Page[]} pages
 * @param {string} pagesDir - the build's integration pages folder
 * @param {string[]} blocked - collects refused URLs
 */
export async function routeBuild(context, pages, pagesDir, blocked) {
    await context.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        const target = routeTarget(pages, pagesDir, url);
        if (target.kind === 'blocked') {
            blocked.push(url.origin + url.pathname);
            return route.abort('blockedbyclient');
        }
        if (target.kind === 'forbidden') return route.fulfill({ status: 403 });
        if (target.kind === 'stub') return route.fulfill({ status: 200, contentType: target.contentType, body: target.body });
        let file = target.path;
        try {
            if ((await stat(file)).isDirectory()) {
                file = join(file, 'index.html');
                // A static server redirects /new-tab to /new-tab/, but Playwright does not route the
                // request a fulfilled redirect leads to. A <base> resolves the page's relative URLs the same way.
                if (!url.pathname.endsWith('/')) {
                    const html = await readFile(file, 'utf8');
                    return route.fulfill({ contentType: 'text/html', body: withBase(html, `${url.pathname}/`) });
                }
            }
            await stat(file);
        } catch {
            return route.fulfill({ status: 404 });
        }
        return route.fulfill({ path: file });
    });
}

/**
 * Routes the build in and installs the integration-test hook `window.__playwright_01`, which the
 * mock transports and the shared messaging fallback record outgoing messages on.
 * @param {BrowserContext} context
 * @param {Page[]} pages
 * @param {string} pagesDir
 * @returns {Promise<{ blocked: string[] }>}
 */
export async function prepareContext(context, pages, pagesDir) {
    /** @type {string[]} */
    const blocked = [];
    await routeBuild(context, pages, pagesDir, blocked);
    await context.addInitScript(() => {
        // The shape messaging/lib/test-utils.mjs installs. Pages add their own fields.
        const w = /** @type {any} */ (window);
        w.__playwright_01 ??= { mockResponses: {}, subscriptionEvents: [], mocks: { outgoing: [] } };
    });
    return { blocked };
}

/**
 * Records what goes wrong in a tab: uncaught errors, console errors and failed requests.
 * @param {import('@playwright/test').Page} tab
 * @param {string[]} origins - origins whose failed requests count (others are refused by design)
 */
export function watchTab(tab, origins) {
    /** @type {string[]} */
    const pageErrors = [];
    /** @type {string[]} */
    const consoleErrors = [];
    /** @type {RequestError[]} */
    const requestErrors = [];
    /** @param {RequestError} error */
    const record = (error) => {
        if (!requestErrors.some((e) => e.url === error.url && e.status === error.status)) requestErrors.push(error);
    };
    tab.on('pageerror', (error) => pageErrors.push(String(error.stack || error)));
    tab.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    tab.on('response', (response) => {
        if (response.status() >= 400)
            record({ status: String(response.status()), url: response.url(), type: response.request().resourceType() });
    });
    tab.on('requestfailed', (request) => {
        if (origins.includes(new URL(request.url()).origin)) record({ status: 'failed', url: request.url(), type: request.resourceType() });
    });
    return { pageErrors, consoleErrors, requestErrors };
}

/** @param {import('@playwright/test').Page} tab */
export async function settle(tab) {
    await tab.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
}

/**
 * Runs the (installed) clock past the mocks' artificial delays, then waits for the page to settle.
 * @param {import('@playwright/test').Page} tab
 */
export async function settleAfterLoad(tab) {
    await tab.clock.runFor(SETTLE_MS);
    await tab.waitForLoadState('networkidle');
    await settle(tab);
}

/**
 * Screenshots the whole page. Special pages often scroll an inner element (e.g. new-tab's
 * <main>), which `fullPage` does not expand, so the viewport grows until nothing scrolls.
 * @param {import('@playwright/test').Page} tab
 * @returns {Promise<{ png: Buffer, height: number }>}
 */
export async function fullPageShot(tab) {
    const start = tab.viewportSize() ?? { width: 1280, height: 800 };
    let height = start.height;
    for (let i = 0; i < 3; i++) {
        const overflow = await tab.evaluate(() => {
            let most = 0;
            for (const el of [document.scrollingElement, ...document.querySelectorAll('*')]) {
                if (!el) continue;
                const overflowY = getComputedStyle(el).overflowY;
                if (el === document.scrollingElement || overflowY === 'auto' || overflowY === 'scroll') {
                    most = Math.max(most, el.scrollHeight - el.clientHeight);
                }
            }
            return most;
        });
        if (overflow <= 0 || height >= MAX_HEIGHT) break;
        height = Math.min(MAX_HEIGHT, height + overflow);
        await tab.setViewportSize({ width: start.width, height });
        await settle(tab);
    }
    const png = await tab.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
    await tab.setViewportSize(start);
    return { png, height };
}

/**
 * Messages the page sent to (simulated) native so far.
 * @param {import('@playwright/test').Page} tab
 * @returns {Promise<unknown[]>}
 */
export function outgoingMessages(tab) {
    return tab.evaluate(() => /** @type {any} */ (window).__playwright_01?.mocks?.outgoing ?? []);
}

/**
 * The start of the visible text in every frame: a page such as Duck Player can show only an
 * embedded frame, which is not blank.
 * @param {import('@playwright/test').Page} tab
 */
export async function visibleText(tab) {
    const texts = await Promise.all(tab.frames().map((frame) => frame.evaluate(() => document.body?.innerText ?? '').catch(() => '')));
    return texts.join(' ').replace(/\s+/g, ' ').trim().slice(0, 120);
}

/**
 * Loads one page state from a build and screenshots it.
 * @param {Browser} browser
 * @param {{ page: Page, pagesDir: string, url: string, platform: import('./pages.mjs').Platform, theme: 'light'|'dark', viewport: { width: number, height: number } }} opts
 * @returns {Promise<Capture>}
 */
export async function capture(browser, { page, pagesDir, url, platform, theme, viewport }) {
    const context = await browser.newContext({ ...contextOptions(platform, viewport), ...STABLE_CONTEXT, colorScheme: theme });
    try {
        // Fixed, so dates match between runs; settleAfterLoad then fires the mocks' timers.
        await context.clock.install({ time: FIXED_TIME });
        const { blocked } = await prepareContext(context, [page], pagesDir);
        const tab = await context.newPage();
        const watched = watchTab(tab, [page.origin]);
        await tab.goto(url, { waitUntil: 'networkidle' });
        await settleAfterLoad(tab);
        const { png, height } = await fullPageShot(tab);
        const outgoing = await outgoingMessages(tab);
        const text = await visibleText(tab);
        return { png, outgoing, ...watched, blocked: [...new Set(blocked)], text, height };
    } finally {
        await context.close();
    }
}

/**
 * WebKit for macOS pages, or null with the reason Chromium is used instead.
 * @returns {Promise<{ browser: Browser|null, reason: string }>}
 */
export async function launchWebkit() {
    if (!existsSync(webkit.executablePath())) return { browser: null, reason: 'WebKit is not installed (doctor --fix installs it)' };
    try {
        return { browser: await webkit.launch(), reason: '' };
    } catch (error) {
        const hint = /missing dependencies/i.test(String(error)) ? ' (npx playwright install-deps webkit, with admin rights)' : '';
        return { browser: null, reason: `WebKit did not start: ${launchErrorSummary(String(error))}${hint}` };
    }
}

/**
 * Playwright's launch errors put the cause in a box after an empty first line; this keeps the words.
 * @param {string} message
 */
export function launchErrorSummary(message) {
    return message
        .split('\n')
        .map((line) => line.replace(/[╔╗╚╝║═]/g, '').trim())
        .filter((line) => line && !/^(Error: )?browserType\.launch:$/.test(line))
        .join(' ')
        .slice(0, 300);
}

/**
 * What makes one render untrustworthy. Console errors are not problems: the mock transports
 * log some by design (e.g. falling back from native messaging).
 * @param {string} side
 * @param {Capture} shot
 * @returns {string[]}
 */
export function renderProblems(side, shot) {
    return [
        ...shot.pageErrors.map((e) => `${side}: uncaught ${e.split('\n')[0]}`),
        ...shot.requestErrors.filter((e) => CRITICAL_RESOURCES.includes(e.type)).map((e) => `${side}: ${e.type} ${e.status} ${e.url}`),
        ...(shot.text === '' ? [`${side}: page shows no text`] : []),
    ];
}

/**
 * @param {string} side
 * @param {Capture} shot
 * @returns {string[]}
 */
export function renderWarnings(side, shot) {
    return [
        ...shot.requestErrors
            .filter((e) => !CRITICAL_RESOURCES.includes(e.type))
            .map((e) => `${side}: ${e.type} ${e.status} ${new URL(e.url).pathname}${new URL(e.url).search}`),
        ...shot.blocked.map((url) => `${side}: blocked request to ${url}`),
    ];
}

/**
 * Compares two PNGs pixel by pixel inside Chromium, so no image library is needed.
 * @param {Browser} browser
 * @param {Buffer} before
 * @param {Buffer} after
 * @returns {Promise<Diff>}
 */
export async function diffPngs(browser, before, after) {
    const tab = await browser.newPage();
    try {
        const result = await tab.evaluate(
            async ({ beforeB64, afterB64 }) => {
                /** @param {string} b64 */
                const load = async (b64) => {
                    const img = new Image();
                    img.src = `data:image/png;base64,${b64}`;
                    await img.decode();
                    return img;
                };
                const [a, b] = await Promise.all([load(beforeB64), load(afterB64)]);
                const width = Math.max(a.width, b.width);
                const height = Math.max(a.height, b.height);
                /** @param {HTMLImageElement} img */
                const pixels = (img) => {
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
                    ctx.drawImage(img, 0, 0);
                    return ctx.getImageData(0, 0, width, height).data;
                };
                const pa = pixels(a);
                const pb = pixels(b);
                const out = document.createElement('canvas');
                out.width = width;
                out.height = height;
                const octx = /** @type {CanvasRenderingContext2D} */ (out.getContext('2d'));
                const diff = octx.createImageData(width, height);
                let changed = 0;
                for (let i = 0; i < pa.length; i += 4) {
                    if (pa[i] !== pb[i] || pa[i + 1] !== pb[i + 1] || pa[i + 2] !== pb[i + 2] || pa[i + 3] !== pb[i + 3]) {
                        changed++;
                        diff.data.set([255, 0, 0, 255], i);
                    } else {
                        const grey = Math.round((pb[i] + pb[i + 1] + pb[i + 2]) / 3);
                        diff.data.set([grey, grey, grey, 60], i);
                    }
                }
                octx.putImageData(diff, 0, 0);
                return {
                    dataUrl: out.toDataURL('image/png'),
                    changedPixels: changed,
                    sameSize: a.width === b.width && a.height === b.height,
                };
            },
            { beforeB64: before.toString('base64'), afterB64: after.toString('base64') },
        );
        return {
            png: Buffer.from(result.dataUrl.slice(result.dataUrl.indexOf(',') + 1), 'base64'),
            changedPixels: result.changedPixels,
            sameSize: result.sameSize,
        };
    } finally {
        await tab.close();
    }
}
