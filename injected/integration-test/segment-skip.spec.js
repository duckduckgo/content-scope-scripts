import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { ResultsCollector } from './page-objects/results-collector.js';

const PAGES = './integration-test/test-pages/segment-skip';
const CONFIG = `${PAGES}/config/segment-skip-enabled.json`;
const CONFIG_SELECTOR_MISS = `${PAGES}/config/segment-skip-selector-miss.json`;
const CONFIG_NO_CONTROLS_SELECTORS = `${PAGES}/config/segment-skip-no-controls-selectors.json`;
const CONFIG_ERROR_EVENTS = `${PAGES}/config/segment-skip-error-events.json`;
const CONFIG_ERROR_EVENTS_SELECTOR_MISS = `${PAGES}/config/segment-skip-error-events-selector-miss.json`;
const CONFIG_ERROR_EVENTS_OFF = `${PAGES}/config/segment-skip-error-events-off.json`;
const CONFIG_NO_DESKTOP_CONTROLS_SELECTORS = `${PAGES}/config/segment-skip-no-desktop-controls-selectors.json`;
const WATCH_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
const MOBILE_WATCH_URL = 'https://m.youtube.com/watch?v=dQw4w9WgXcQ';
const EMBED_URL = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ';

/**
 * The skip button is sized by input: 48px on touch platforms (Android here, iOS and iPad in the app), 36px with a mouse.
 * @param {import('@playwright/test').TestInfo} testInfo
 */
const buttonHeight = (testInfo) => (testInfo.project.name === 'android' ? '48px' : '36px');

const OVERLAY = '.ddg-segmentskip-overlay';
const MARKER = `${OVERLAY} > div`;
const SKIP_BUTTON = '.ddg-segmentskip-skip';

const CONFIG_MANUAL = { enabled: true, skipMode: 'manual', version: 1 };
const CONFIG_AUTO = { enabled: true, skipMode: 'auto', version: 1 };
/** The clip is 12s long. The second segment was submitted against a 40s cut, so it must be ignored. */
const SEGMENTS = {
    segments: [
        {
            start: 2,
            end: 5,
            category: 'sponsor',
            actionType: 'skip',
            uuid: 'a',
            videoDuration: 12,
        },
        {
            start: 8,
            end: 10,
            category: 'sponsor',
            actionType: 'skip',
            uuid: 'stale',
            videoDuration: 40,
        },
    ],
};

/**
 * Serves the clip with byte-range support. Without it Chromium treats the media as unseekable and ignores
 * `currentTime` writes, which the tests rely on.
 * @param {import('@playwright/test').Route} route
 */
function fulfillVideo(route) {
    const file = readFileSync(`${PAGES}/video.webm`);
    const range = route
        .request()
        .headers()
        .range?.match(/bytes=(\d+)-(\d*)/);
    if (!range) {
        return route.fulfill({
            body: file,
            contentType: 'video/webm',
            headers: { 'Accept-Ranges': 'bytes' },
        });
    }
    const start = Number(range[1]);
    const end = range[2] ? Number(range[2]) : file.length - 1;
    return route.fulfill({
        status: 206,
        body: file.subarray(start, end + 1),
        contentType: 'video/webm',
        headers: {
            'Accept-Ranges': 'bytes',
            'Content-Range': `bytes ${start}-${end}/${file.length}`,
        },
    });
}

/**
 * The feature only acts on YouTube hosts, so the fake player page and its clip are served from youtube.com and
 * youtube-nocookie.com URLs. Everything else under those hosts gets the player page too.
 * @param {import('@playwright/test').Page} page
 */
async function routeYouTube(page) {
    await page.route(/^https:\/\/(?:www|m)\.youtube(-nocookie)?\.com\//, (route) => {
        const { pathname } = new URL(route.request().url());
        if (pathname.endsWith('/video.webm')) return fulfillVideo(route);
        // YouTube enforces Trusted Types, so assigning a plain string to innerHTML throws there.
        return route.fulfill({
            body: readFileSync(`${PAGES}/index.html`, 'utf8'),
            contentType: 'text/html',
            headers: {
                'Content-Security-Policy': "require-trusted-types-for 'script'",
            },
        });
    });
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').TestInfo} testInfo
 * @param {{ config?: string | Record<string, any>, responses?: Record<string, any>, url?: string, framedBy?: string, internal?: boolean }} [options]
 *   `framedBy` loads that URL as a page that embeds the player in an iframe instead of the player itself.
 */
async function loadPlayer(page, testInfo, { config = CONFIG, responses = {}, url = WATCH_URL, framedBy, internal } = {}) {
    const collector = ResultsCollector.create(page, testInfo.project.use);
    collector.withMockResponse({
        getConfig: CONFIG_MANUAL,
        getSegments: SEGMENTS,
        ...responses,
    });
    // Android messaging needs its interface names; the other platforms ignore them.
    collector.withUserPreferences({
        messageSecret: 'duckduckgo-android-messaging-secret',
        javascriptInterface: 'contentScopeScripts',
        messageCallback: 'messageCallback',
    });
    await routeYouTube(page);
    if (framedBy) {
        // Registered after routeYouTube: Playwright tries the most recently registered route first.
        await page.route(framedBy, (route) =>
            route.fulfill({
                body: `<iframe src="${url}" width="320" height="180"></iframe>`,
                contentType: 'text/html',
            }),
        );
    }
    await collector.setup({ config, platform: internal ? { internal } : undefined });
    await page.goto(framedBy ?? url);
    return collector;
}

/**
 * @param {import('@playwright/test').Page | import('@playwright/test').Frame} page
 * @param {number} seconds
 */
async function seekTo(page, seconds) {
    await page.evaluate((t) => {
        const video = /** @type {HTMLVideoElement} */ (document.querySelector('video'));
        video.currentTime = t;
    }, seconds);
}

/**
 * Plays the video and resolves once it is actually playing.
 * @param {import('@playwright/test').Page | import('@playwright/test').Frame} page
 * @param {number} [playbackRate]
 */
async function play(page, playbackRate = 1) {
    await page.evaluate(async (rate) => {
        const video = /** @type {HTMLVideoElement} */ (document.querySelector('video'));
        video.playbackRate = rate;
        const playing = new Promise((resolve) => video.addEventListener('playing', resolve, { once: true }));
        await video.play();
        await playing;
    }, playbackRate);
}

/** @param {import('@playwright/test').Page} page */
async function pause(page) {
    await page.evaluate(() => /** @type {HTMLVideoElement} */ (document.querySelector('video')).pause());
}

/**
 * Shows or hides the fake player's controls the way m.youtube.com does: the player's own controls are off
 * (ytp-hide-controls) and a separate #player-control-overlay gets fadein while it shows.
 * @param {import('@playwright/test').Page} page
 * @param {boolean} visible
 */
async function setControlsVisible(page, visible) {
    await page.evaluate((v) => {
        const player = /** @type {HTMLElement} */ (document.querySelector('#movie_player'));
        player.classList.replace('ytp-autohide', 'ytp-hide-controls');
        let overlay = document.querySelector('#player-control-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'player-control-overlay';
            /** @type {HTMLElement} */ (overlay).style.cssText = 'position: absolute; inset: 0; pointer-events: none';
            const toggle = document.createElement('button');
            toggle.id = 'player-controls-a11y-toggle';
            toggle.hidden = true;
            const controls = overlay;
            const toggleControls = () => controls.classList.toggle('fadein');
            toggle.addEventListener('click', toggleControls);
            player.querySelector('video')?.addEventListener('click', toggleControls);
            document.querySelector('#player-container-id')?.append(toggle, overlay);
        }
        overlay.classList.toggle('fadein', v);
    }, visible);
}

/**
 * Shows or hides the fake player's controls the way desktop YouTube does: ytp-autohide on the player while they are faded out.
 * @param {import('@playwright/test').Page} page
 * @param {boolean} visible
 */
async function setDesktopControlsVisible(page, visible) {
    await page.evaluate((v) => document.querySelector('#movie_player')?.classList.toggle('ytp-autohide', !v), visible);
}

/** @param {import('@playwright/test').Page | import('@playwright/test').Frame} page */
function currentTime(page) {
    return page.evaluate(() => /** @type {HTMLVideoElement} */ (document.querySelector('video')).currentTime);
}

/**
 * @param {ResultsCollector} collector
 * @param {string} method
 */
async function requestsFor(collector, method) {
    const messages = await collector.outgoingMessages();
    return messages.filter((m) => m.payload.featureName === 'segmentSkip' && /** @type {any} */ (m.payload).method === method);
}

/**
 * The types of the webEvent messages sent so far, in order.
 * @param {ResultsCollector} collector
 */
async function webEventTypes(collector) {
    const messages = await collector.outgoingMessages();
    return messages
        .filter((m) => m.payload.featureName === 'webEvents' && /** @type {any} */ (m.payload).method === 'webEvent')
        .map((m) => /** @type {any} */ (m.payload).params.type);
}

test.describe('SegmentSkip', () => {
    test('asks for config before segments and draws only segments matching the video duration', async ({ page }, testInfo) => {
        const collector = await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);
        // 2s of 12s from the left, 7s of 12s from the right.
        await expect(page.locator(MARKER)).toHaveCSS('left', /^53\.3/);
        await expect(page.locator(MARKER)).toHaveCSS('right', /^186\.6/);

        const methods = (await collector.outgoingMessages())
            .filter((m) => m.payload.featureName === 'segmentSkip')
            .map((m) => /** @type {any} */ (m.payload).method);
        expect(methods).toEqual(['getConfig', 'getSegments']);
        expect(/** @type {any} */ ((await requestsFor(collector, 'getSegments'))[0].payload).params).toEqual({ videoID: 'dQw4w9WgXcQ' });
    });

    test('manual mode: shows the skip button inside a segment and seeks to its end on click', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);

        await seekTo(page, 3);
        await expect(page.locator(`#movie_player > ${SKIP_BUTTON}`)).toBeVisible();

        await page.locator(SKIP_BUTTON).click();
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        expect(await currentTime(page)).toBeCloseTo(5, 1);
    });

    test('manual mode: hides the skip button after 8 seconds of playback until playback leaves the segment', async ({ page }, testInfo) => {
        await page.clock.install();
        await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);

        // While paused, the button stays up however long it waits.
        await seekTo(page, 2);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await page.clock.runFor(10000);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        // Playback counts. The countdown runs on the page's fake clock, the video on the real one, slowed down so it stays
        // inside the segment for the whole test.
        await play(page, 0.1);
        await page.clock.runFor(4000);
        // A pause stops the countdown, and playing again resumes it where it was.
        await pause(page);
        await page.clock.runFor(10000);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await play(page, 0.1);
        await page.clock.runFor(3000);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await page.clock.runFor(1000);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        await pause(page);

        // A seek within the same segment keeps it hidden.
        await page.evaluate(() => {
            const video = /** @type {HTMLVideoElement} */ (document.querySelector('video'));
            const seeked = new Promise((resolve) => video.addEventListener('seeked', resolve, { once: true }));
            video.currentTime = 4;
            return seeked;
        });
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);

        // Leaving the segment and coming back shows it again.
        await seekTo(page, 6);
        await expect.poll(() => currentTime(page)).toBeCloseTo(6, 1);
        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        // So does leaving it through the button.
        await page.locator(SKIP_BUTTON).click();
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        // And playing past its end.
        await play(page, 0.1);
        await page.clock.runFor(8000);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        await page.evaluate(() => {
            /** @type {HTMLVideoElement} */ (document.querySelector('video')).playbackRate = 1;
        });
        await expect.poll(() => currentTime(page)).toBeGreaterThan(5.3);
        await pause(page);
        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
    });

    test("manual mode: shows the skip button only while YouTube's controls are hidden", async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo, { url: MOBILE_WATCH_URL });
        await expect(page.locator(MARKER)).toHaveCount(1);
        await setControlsVisible(page, true);

        // Paused, so no timeupdate fires: only the controls toggling can bring the button back.
        await seekTo(page, 3);
        await expect.poll(() => currentTime(page)).toBeCloseTo(3, 1);
        await expect(page.locator(SKIP_BUTTON)).toBeHidden();

        await setControlsVisible(page, false);
        const button = page.locator(`#player-container-id > ${SKIP_BUTTON}`);
        await expect(button).toBeVisible();
        await expect(button).toHaveCSS('height', buttonHeight(testInfo));
        await expect
            .poll(() =>
                button.evaluate((element) => {
                    const buttonRect = element.getBoundingClientRect();
                    const videoRect = /** @type {HTMLVideoElement} */ (document.querySelector('video')).getBoundingClientRect();
                    return { bottom: videoRect.bottom - buttonRect.bottom, right: videoRect.right - buttonRect.right };
                }),
            )
            .toEqual({ bottom: 16, right: 12 });
        await setControlsVisible(page, true);
        await expect(page.locator(SKIP_BUTTON)).toBeHidden();
        await setControlsVisible(page, false);
        await page.locator(SKIP_BUTTON).click();
        expect(await currentTime(page)).toBeCloseTo(5, 1);
    });

    test("hides Duck Player's in-player icon inside a segment", async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);
        // Stands in for the icon Duck Player's video overlay adds to the player.
        await page.evaluate(() => {
            const icon = document.createElement('div');
            icon.className = 'ddg-overlay';
            icon.dataset.size = 'video-player';
            icon.textContent = 'Dax';
            document.querySelector('#movie_player')?.append(icon);
        });
        const icon = page.locator('.ddg-overlay');
        await expect(icon).toBeVisible();
        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await expect(icon).toBeHidden();
        await seekTo(page, 6);
        await expect(icon).toBeVisible();
    });

    test("manual mode: the desktop skip button stays in place when YouTube's controls show or hide", async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);
        await setDesktopControlsVisible(page, true);
        await seekTo(page, 3);
        const button = page.locator(SKIP_BUTTON);
        await expect(button).toBeVisible();
        await expect(button).toHaveCSS('height', buttonHeight(testInfo));
        await expect(button).toHaveCSS('right', '20px');
        await expect(button).toHaveCSS('bottom', '145px');
        await setDesktopControlsVisible(page, false);
        await expect(button).toBeVisible();
        await expect(button).toHaveCSS('bottom', '145px');
        await button.click();
        expect(await currentTime(page)).toBeCloseTo(5, 1);
    });

    test("manual mode: the skip button countdown pauses while YouTube's controls are visible", async ({ page }, testInfo) => {
        await page.clock.install();
        await loadPlayer(page, testInfo, { url: MOBILE_WATCH_URL });
        await expect(page.locator(MARKER)).toHaveCount(1);

        await seekTo(page, 2);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        // Slowed down so playback stays inside the segment for the whole test.
        await play(page, 0.1);
        await page.clock.runFor(4000);
        await setControlsVisible(page, true);
        await expect(page.locator(SKIP_BUTTON)).toBeHidden();
        await page.clock.runFor(10000);
        // 14s of playback in total, but only 4s of it with the button on screen.
        await setControlsVisible(page, false);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await page.clock.runFor(3000);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await page.clock.runFor(1000);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        await pause(page);
    });

    test('manual mode: desktop controls pause the countdown while the button stays visible', async ({ page }, testInfo) => {
        await page.clock.install();
        await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);
        await seekTo(page, 2);
        const button = page.locator(SKIP_BUTTON);
        await expect(button).toBeVisible();
        await play(page, 0.1);
        await page.clock.runFor(4000);

        await setDesktopControlsVisible(page, true);
        await page.clock.runFor(10000);
        await expect(button).toBeVisible();

        await setDesktopControlsVisible(page, false);
        await page.clock.runFor(2000);
        await expect(button).toBeVisible();
        await page.clock.runFor(2500);
        await expect(button).toHaveCount(0);
        await pause(page);
    });

    test('an empty controlsVisibleSelectors list shows the skip button whatever the controls do', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo, { url: MOBILE_WATCH_URL, config: CONFIG_NO_CONTROLS_SELECTORS });
        await expect(page.locator(MARKER)).toHaveCount(1);
        await setControlsVisible(page, true);
        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
    });

    test('an empty desktopControlsVisibleSelectors list keeps the desktop countdown running whatever the controls do', async ({
        page,
    }, testInfo) => {
        await page.clock.install();
        await loadPlayer(page, testInfo, { config: CONFIG_NO_DESKTOP_CONTROLS_SELECTORS });
        await expect(page.locator(MARKER)).toHaveCount(1);
        await setDesktopControlsVisible(page, true);
        await seekTo(page, 2);
        const button = page.locator(SKIP_BUTTON);
        await expect(button).toBeVisible();
        await play(page, 0.1);
        await page.clock.runFor(8500);
        await expect(button).toHaveCount(0);
        await pause(page);
    });

    test('auto mode: skips a segment that playback enters naturally, then offers to undo', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO } });
        await expect(page.locator(MARKER)).toHaveCount(1);

        await seekTo(page, 1.5);
        await play(page);
        // Playing through the segment would take 3.5s; reaching its end sooner proves the skip.
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(5);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        // Undo goes back to the segment start and lets it play: no second skip and no button while inside it.
        await page.locator(SKIP_BUTTON).click();
        await expect.poll(() => currentTime(page)).toBeLessThan(3);
        expect(await currentTime(page)).toBeGreaterThanOrEqual(2);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        await expect.poll(() => currentTime(page), { timeout: 4000 }).toBeGreaterThan(4);
        expect(await currentTime(page)).toBeLessThan(5);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
    });

    test('auto mode: undo plays through overlapping and touching segments, then skips again', async ({ page }, testInfo) => {
        const segments = {
            segments: [
                { start: 2, end: 4, category: 'sponsor', actionType: 'skip', uuid: 'a', videoDuration: 12 },
                { start: 3, end: 5, category: 'sponsor', actionType: 'skip', uuid: 'b', videoDuration: 12 },
                { start: 5, end: 7, category: 'sponsor', actionType: 'skip', uuid: 'c', videoDuration: 12 },
            ],
        };
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO, getSegments: segments } });
        await expect(page.locator(MARKER)).toHaveCount(3);
        await seekTo(page, 1.5);
        await play(page);
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(7);
        await page.locator(SKIP_BUTTON).click();
        await expect.poll(() => currentTime(page)).toBeLessThan(3);
        await expect.poll(() => currentTime(page), { timeout: 4000 }).toBeGreaterThan(5.2);
        expect(await currentTime(page)).toBeLessThan(7);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        await expect.poll(() => currentTime(page), { timeout: 3000 }).toBeGreaterThan(7);
        await seekTo(page, 1.5);
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(7);
    });

    test('auto mode: a manual seek after undo restores the skip button', async ({ page }, testInfo) => {
        const segments = {
            segments: [
                { start: 2, end: 4, category: 'sponsor', actionType: 'skip', uuid: 'a', videoDuration: 12 },
                { start: 4, end: 7, category: 'sponsor', actionType: 'skip', uuid: 'b', videoDuration: 12 },
            ],
        };
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO, getSegments: segments } });
        await expect(page.locator(MARKER)).toHaveCount(2);
        await seekTo(page, 1.5);
        await play(page);
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(7);
        await page.locator(SKIP_BUTTON).click();
        await expect.poll(() => currentTime(page)).toBeLessThan(3);
        await seekTo(page, 5);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await page.locator(SKIP_BUTTON).click();
        await expect.poll(() => currentTime(page)).toBeGreaterThanOrEqual(7);
    });

    test('auto mode: the undo button hides after 5 seconds', async ({ page }, testInfo) => {
        await page.clock.install();
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO } });
        await expect(page.locator(MARKER)).toHaveCount(1);

        await seekTo(page, 1.5);
        await play(page);
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(5);
        await pause(page);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        // Counted in wall-clock time, so a paused video still loses it.
        await page.clock.runFor(4800);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await page.clock.runFor(400);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
    });

    test('auto mode: the undo button hides while an ad is showing', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO } });
        await expect(page.locator(MARKER)).toHaveCount(1);

        await seekTo(page, 1.5);
        await play(page);
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(5);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        await page.evaluate(() => document.querySelector('#movie_player')?.classList.add('ad-showing'));
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
    });

    test("auto mode: dismisses YouTube's mobile controls once to show Undo Skip immediately", async ({ page }, testInfo) => {
        await page.clock.install();
        await loadPlayer(page, testInfo, { url: MOBILE_WATCH_URL, responses: { getConfig: CONFIG_AUTO } });
        await expect(page.locator(MARKER)).toHaveCount(1);
        await setControlsVisible(page, true);
        await page.locator('video').evaluate((element) => {
            const video = /** @type {HTMLVideoElement} */ (element);
            video.addEventListener('seeked', () => {
                // YouTube can reopen the controls while finishing a seek.
                if (video.currentTime >= 5) document.querySelector('#player-control-overlay')?.classList.add('fadein');
            });
        });

        await seekTo(page, 1.5);
        await play(page);
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(5);
        await pause(page);

        const controls = page.locator('#player-control-overlay');
        await expect(controls).not.toHaveClass(/\bfadein\b/);
        const undo = page.locator(`${SKIP_BUTTON}.undo`);
        await expect(undo).toHaveClass(/\bon\b/);
        await page.clock.runFor(3000);
        await expect(undo).toHaveClass(/\bon\b/);

        // The first user tap reopens the controls. They stay open and pause the undo countdown.
        await page.locator('video').click({ position: { x: 10, y: 10 } });
        await expect(controls).toHaveClass(/\bfadein\b/);
        await page.clock.runFor(6000);
        await expect(controls).toHaveClass(/\bfadein\b/);
        await expect(undo).toBeHidden();
        await setControlsVisible(page, false);
        await expect(undo).toHaveClass(/\bon\b/);
        await page.clock.runFor(2500);
        await expect(undo).toHaveCount(0);
    });

    for (const toggleSelectors of [['[', '#missing-toggle', '#custom-toggle'], []]) {
        const dismissesControls = toggleSelectors.length > 0;
        test(`auto mode: ${dismissesControls ? 'uses the configured controls toggle' : 'keeps controls open with an empty toggle list'}`, async ({
            page,
        }, testInfo) => {
            await page.clock.install();
            const config = JSON.parse(readFileSync(CONFIG, 'utf8'));
            config.features.segmentSkip.settings = {
                controlsVisibleSelectors: ['#custom-controls.fadein'],
                controlsToggleSelectors: toggleSelectors,
            };
            await loadPlayer(page, testInfo, { config, url: MOBILE_WATCH_URL, responses: { getConfig: CONFIG_AUTO } });
            await expect(page.locator(MARKER)).toHaveCount(1);
            await setControlsVisible(page, true);
            await page.locator('#player-control-overlay').evaluate((element) => (element.id = 'custom-controls'));
            if (dismissesControls) {
                await page.locator('#player-controls-a11y-toggle').evaluate((element) => (element.id = 'custom-toggle'));
            }

            await seekTo(page, 1.5);
            await play(page);
            await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(5);
            await pause(page);
            await page.clock.runFor(500);

            const controls = page.locator('#custom-controls');
            const undo = page.locator(`${SKIP_BUTTON}.undo`);
            if (!dismissesControls) {
                await expect(controls).toHaveClass(/\bfadein\b/);
                await expect(undo).toBeHidden();
                await controls.evaluate((element) => element.classList.remove('fadein'));
            }
            await expect(controls).not.toHaveClass(/\bfadein\b/);
            await expect(undo).toHaveClass(/\bon\b/);
        });
    }

    for (const [surface, url, framedBy] of [
        ['desktop YouTube', WATCH_URL],
        ['mobile YouTube', MOBILE_WATCH_URL],
        ['Duck Player embed', EMBED_URL],
        ['Android Duck Player iframe', EMBED_URL, 'https://www.youtube-nocookie.com/player'],
    ]) {
        test(`auto mode: Undo Skip shares the Skip button's position on ${surface}`, async ({ page }, testInfo) => {
            test.skip(Boolean(framedBy) && testInfo.project.name !== 'android', 'Android drives its Duck Player iframe from the top frame');
            await loadPlayer(page, testInfo, { url, framedBy, responses: { getConfig: CONFIG_AUTO } });
            const player = framedBy ? page.frames()[1] : page;
            await expect(player.locator(MARKER)).toHaveCount(1);

            if (url === WATCH_URL) await setDesktopControlsVisible(page, true);
            if (url === EMBED_URL) {
                // Simulate letterboxing by extending the controls host below the video.
                await player.locator('#player-controls').evaluate((host) => host.style.setProperty('height', '220px'));
            }
            // Seeking into a segment in auto mode offers the regular Skip button.
            await seekTo(player, 3);
            const button = player.locator(SKIP_BUTTON);
            await expect(button).toHaveClass(/\bon\b/);
            const placement = () =>
                button.evaluate((element) => {
                    const { right, bottom, height, transform } = getComputedStyle(element);
                    return { right, bottom, height, transform };
                });
            await expect.poll(async () => (await placement()).transform).toBe('none');
            const skipPlacement = await placement();

            await seekTo(player, 1.5);
            await play(player);
            await expect.poll(() => currentTime(player), { timeout: 2500 }).toBeGreaterThanOrEqual(5);
            await expect(button).toHaveClass(/\bundo\b/);
            await expect.poll(placement).toEqual(skipPlacement);
        });
    }

    test('auto mode: a seek into a segment shows the button instead of skipping', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO } });
        await expect(page.locator(MARKER)).toHaveCount(1);

        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        expect(await currentTime(page)).toBeCloseTo(3, 1);

        await page.locator(SKIP_BUTTON).click();
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        expect(await currentTime(page)).toBeCloseTo(5, 1);
    });

    test('auto mode: a seek back into a skipped segment shows the button while Undo Skip is offered', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO } });
        await expect(page.locator(MARKER)).toHaveCount(1);
        await seekTo(page, 1.5);
        await play(page);
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(5);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        // YouTube changes the player's classes in the same task as the seek when a drag is released; the class observer
        // then re-checks before the seeking event marks the seek as the user's.
        await page.evaluate(() => {
            /** @type {HTMLVideoElement} */ (document.querySelector('video')).currentTime = 3;
            document.querySelector('#movie_player')?.classList.toggle('ytp-drag-ended');
        });
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        await page.waitForTimeout(300);
        expect(await currentTime(page)).toBeLessThan(5);

        await page.locator(SKIP_BUTTON).click();
        await expect.poll(() => currentTime(page)).toBeGreaterThanOrEqual(5);
    });

    test('auto mode: a seek outside any segment withdraws Undo Skip', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO } });
        await expect(page.locator(MARKER)).toHaveCount(1);
        await seekTo(page, 1.5);
        await play(page);
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(5);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        await seekTo(page, 10);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        expect(await currentTime(page)).toBeGreaterThanOrEqual(10);
    });

    test('auto mode: skips touching segments in one jump', async ({ page }, testInfo) => {
        // Landing at 5 would enter the second segment by a seek, which shows its button instead of skipping it.
        const segments = [
            {
                start: 2,
                end: 5,
                category: 'sponsor',
                actionType: 'skip',
                uuid: 'a',
                videoDuration: 12,
            },
            {
                start: 5,
                end: 8,
                category: 'sponsor',
                actionType: 'skip',
                uuid: 'b',
                videoDuration: 12,
            },
        ];
        await loadPlayer(page, testInfo, {
            responses: { getConfig: CONFIG_AUTO, getSegments: { segments } },
        });
        await expect(page.locator(MARKER)).toHaveCount(2);

        await seekTo(page, 1.5);
        await play(page);
        // Playing through both segments would take 6.5s; reaching their end sooner proves the single skip.
        await expect.poll(() => currentTime(page), { timeout: 2500 }).toBeGreaterThanOrEqual(8);
    });

    test('treats a malformed segments response as no segments', async ({ page }, testInfo) => {
        /** @type {Error[]} */
        const errors = [];
        page.on('pageerror', (e) => errors.push(e));
        const collector = await loadPlayer(page, testInfo, {
            responses: { getSegments: {} },
        });
        await expect.poll(() => requestsFor(collector, 'getSegments')).toHaveLength(1);
        await expect(page.locator('video')).toHaveJSProperty('readyState', 4);
        await seekTo(page, 3);
        await expect(page.locator(OVERLAY)).toHaveCount(0);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test('discards a segments response that arrives after the feature was turned off', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name === 'android', 'The Android mock answers within the request call, so no answer can be held back');
        await page.clock.install();
        const collector = await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);
        await collector.simulateSubscriptionMessage('segmentSkip', 'onConfigChanged', { enabled: false, skipMode: 'manual' });
        await expect(page.locator(OVERLAY)).toHaveCount(0);

        // The mock answers one timer tick after the request, so a paused clock holds the answer back until after the
        // feature is turned off again. The Windows mock also delivers subscription events on a timer tick, so both
        // events are queued before the clock runs: the answer, queued when the enable is handled, lands after the
        // disable.
        await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
        await collector.simulateSubscriptionMessage('segmentSkip', 'onConfigChanged', { enabled: true, skipMode: 'manual' });
        await collector.simulateSubscriptionMessage('segmentSkip', 'onConfigChanged', { enabled: false, skipMode: 'manual' });
        // Fires the held answer before checking, so the absence of segments isn't just the answer not having arrived yet.
        await page.clock.runFor(100);
        await expect.poll(() => requestsFor(collector, 'getSegments')).toHaveLength(2);
        await page.clock.resume();

        await seekTo(page, 3);
        await expect(page.locator('video')).toHaveJSProperty('currentTime', 3);
        await expect(page.locator(OVERLAY)).toHaveCount(0);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
    });

    test('a segment ending past the video end leaves no button once the skip reaches the end', async ({ page }, testInfo) => {
        // The seek to 13s is clamped to the 12s clip end, which is still before the segment end.
        const segments = [
            {
                start: 10,
                end: 13,
                category: 'sponsor',
                actionType: 'skip',
                uuid: 'outro',
                videoDuration: 12,
            },
        ];
        await loadPlayer(page, testInfo, {
            responses: { getSegments: { segments } },
        });
        await expect(page.locator(MARKER)).toHaveCount(1);

        await seekTo(page, 11);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        const seekedToEnd = page.evaluate(() => {
            const video = /** @type {HTMLVideoElement} */ (document.querySelector('video'));
            return new Promise((resolve) => video.addEventListener('seeked', () => video.currentTime > 11.5 && resolve(true)));
        });
        await page.locator(SKIP_BUTTON).click();
        await seekedToEnd;
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
    });

    test('onConfigChanged switches mode without refetching and disables the feature', async ({ page }, testInfo) => {
        const collector = await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);
        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        // The user seeked into this segment, so switching to auto keeps the button rather than jumping.
        await collector.simulateSubscriptionMessage('segmentSkip', 'onConfigChanged', { enabled: true, skipMode: 'auto' });
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
        expect(await currentTime(page)).toBeCloseTo(3, 1);
        expect(await requestsFor(collector, 'getSegments')).toHaveLength(1);

        await collector.simulateSubscriptionMessage('segmentSkip', 'onConfigChanged', { enabled: false, skipMode: 'auto' });
        await expect(page.locator(OVERLAY)).toHaveCount(0);
        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        expect(await currentTime(page)).toBeCloseTo(3, 1);

        await collector.simulateSubscriptionMessage('segmentSkip', 'onConfigChanged', { enabled: true, skipMode: 'manual' });
        await expect(page.locator(MARKER)).toHaveCount(1);
        expect(await requestsFor(collector, 'getSegments')).toHaveLength(2);
    });

    test('does nothing when getConfig says disabled', async ({ page }, testInfo) => {
        const collector = await loadPlayer(page, testInfo, {
            responses: { getConfig: { ...CONFIG_MANUAL, enabled: false } },
        });
        await expect(page.locator('video')).toHaveJSProperty('readyState', 4);
        await seekTo(page, 3);
        await expect(page.locator(OVERLAY)).toHaveCount(0);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        expect(await requestsFor(collector, 'getSegments')).toHaveLength(0);
    });

    test('nothing happens while an ad is showing', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo, { responses: { getConfig: CONFIG_AUTO } });
        await expect(page.locator(MARKER)).toHaveCount(1);

        await page.evaluate(() => document.querySelector('#movie_player')?.classList.add('ad-showing'));
        await seekTo(page, 3);
        await expect(page.locator(OVERLAY)).toHaveCount(0);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        expect(await currentTime(page)).toBeCloseTo(3, 1);

        await page.evaluate(() => document.querySelector('#movie_player')?.classList.remove('ad-showing'));
        await seekTo(page, 3.5);
        await expect(page.locator(MARKER)).toHaveCount(1);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();
    });

    test('clears the UI when the page navigates away from the video', async ({ page }, testInfo) => {
        await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);
        await seekTo(page, 3);
        await expect(page.locator(SKIP_BUTTON)).toBeVisible();

        await page.evaluate(() => history.pushState({}, '', '/results?search_query=ducks'));
        await expect(page.locator(OVERLAY)).toHaveCount(0);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
    });

    test('discards a segments response that arrives after the user left the video', async ({ page }, testInfo) => {
        const collector = await loadPlayer(page, testInfo);
        await expect(page.locator(MARKER)).toHaveCount(1);

        // The mock answers one timer tick after the request, so leaving the video synchronously after requesting it
        // makes that answer stale. A synthetic loadstart makes the feature re-read the URL right away.
        const markers = await page.evaluate(async () => {
            const video = /** @type {HTMLVideoElement} */ (document.querySelector('video'));
            const navigate = (/** @type {string} */ path) => {
                history.pushState({}, '', path);
                video.dispatchEvent(new Event('loadstart'));
            };
            navigate('/watch?v=AAAAAAAAAAA');
            navigate('/results?search_query=ducks');
            await new Promise((resolve) => setTimeout(resolve, 0));
            return document.querySelectorAll('.ddg-segmentskip-overlay > div').length;
        });
        expect(markers).toBe(0);
        expect((await requestsFor(collector, 'getSegments')).map((m) => /** @type {any} */ (m.payload).params.videoID)).toEqual([
            'dQw4w9WgXcQ',
            'AAAAAAAAAAA',
        ]);
    });

    test('selector miss: no UI and no errors', async ({ page }, testInfo) => {
        /** @type {Error[]} */
        const errors = [];
        page.on('pageerror', (e) => errors.push(e));
        const collector = await loadPlayer(page, testInfo, {
            config: CONFIG_SELECTOR_MISS,
        });
        await expect.poll(() => requestsFor(collector, 'getSegments')).toHaveLength(1);
        await expect(page.locator('video')).toHaveJSProperty('readyState', 4);
        await seekTo(page, 3);
        await expect(page.locator(OVERLAY)).toHaveCount(0);
        await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test.describe('error events', () => {
        test('a selector miss fires buttonPlacementError and segmentHighlightError once each', async ({ page }, testInfo) => {
            const collector = await loadPlayer(page, testInfo, { config: CONFIG_ERROR_EVENTS_SELECTOR_MISS });
            await expect(page.locator('video')).toHaveJSProperty('readyState', 4);
            await seekTo(page, 3);
            await expect.poll(() => webEventTypes(collector)).toEqual(['segmentSkip_buttonPlacementError']);
            // Both selectors stay missing through repeated timeupdates during playback.
            await play(page);
            await expect.poll(() => currentTime(page)).toBeGreaterThan(6.5);
            await expect.poll(() => webEventTypes(collector)).toContain('segmentSkip_segmentHighlightError');
            await pause(page);
            expect((await webEventTypes(collector)).sort()).toEqual([
                'segmentSkip_buttonPlacementError',
                'segmentSkip_segmentHighlightError',
            ]);
            const messages = (await collector.outgoingMessages()).filter((m) => m.payload.featureName === 'webEvents');
            for (const msg of messages) {
                expect(/** @type {any} */ (msg.payload).params.data).toEqual({});
            }
        });

        test('replacing the progress bar during playback draws the marks again without firing an error', async ({ page }, testInfo) => {
            const collector = await loadPlayer(page, testInfo, { config: CONFIG_ERROR_EVENTS });
            await expect(page.locator(MARKER)).toHaveCount(1);
            await play(page);

            await page.evaluate(async () => {
                const bar = /** @type {HTMLElement} */ (document.querySelector('.ytp-progress-bar'));
                const container = /** @type {HTMLElement} */ (bar.parentElement);
                const video = /** @type {HTMLVideoElement} */ (document.querySelector('video'));
                bar.remove();
                await new Promise((resolve) => video.addEventListener('timeupdate', resolve, { once: true }));
                container.append(bar.cloneNode());
            });

            await expect(page.locator(MARKER)).toHaveCount(1);
            await expect.poll(() => currentTime(page)).toBeGreaterThan(3.5);
            await pause(page);
            expect(await webEventTypes(collector)).toEqual([]);
        });

        for (const internal of [true, false]) {
            test(`internal rollout with the platform flag ${internal ? 'on' : 'off'}`, async ({ page }, testInfo) => {
                const config = JSON.parse(readFileSync(CONFIG_ERROR_EVENTS, 'utf8'));
                config.features.segmentSkip.settings.progressBarSelectors = ['.does-not-exist'];
                config.features.webInterferenceDetection.settings.interferenceTypes.segmentSkip.state = 'internal';
                const collector = await loadPlayer(page, testInfo, { config, internal });
                await expect.poll(() => requestsFor(collector, 'getSegments')).toHaveLength(1);
                await play(page);
                await expect.poll(() => currentTime(page)).toBeGreaterThan(3.5);
                await pause(page);
                expect(await webEventTypes(collector)).toEqual(internal ? ['segmentSkip_segmentHighlightError'] : []);
            });
        }

        test('a skip the player reverts fires segmentSkipError', async ({ page }, testInfo) => {
            const collector = await loadPlayer(page, testInfo, { config: CONFIG_ERROR_EVENTS });
            await expect(page.locator(MARKER)).toHaveCount(1);
            await seekTo(page, 3);
            await expect(page.locator(SKIP_BUTTON)).toBeVisible();
            // Stands in for a player that refuses the jump: the seek to the segment end is sent back into the segment.
            await page.evaluate(() => {
                const video = /** @type {HTMLVideoElement} */ (document.querySelector('video'));
                video.addEventListener('seeking', function revert() {
                    if (video.currentTime < 4.9) return;
                    video.removeEventListener('seeking', revert);
                    video.currentTime = 3;
                });
            });
            await page.locator(SKIP_BUTTON).click();
            await expect.poll(() => webEventTypes(collector)).toEqual(['segmentSkip_segmentSkipError']);
        });

        test('a flag set to false or a missing type fires nothing', async ({ page }, testInfo) => {
            const collector = await loadPlayer(page, testInfo, { config: CONFIG_ERROR_EVENTS_OFF });
            await expect.poll(() => requestsFor(collector, 'getSegments')).toHaveLength(1);
            await expect(page.locator('video')).toHaveJSProperty('readyState', 4);
            await seekTo(page, 3);
            await expect.poll(() => currentTime(page)).toBeCloseTo(3, 1);
            await play(page);
            await expect.poll(() => currentTime(page)).toBeGreaterThan(6.5);
            await pause(page);
            expect(await webEventTypes(collector)).toEqual([]);
        });

        test('the happy path fires nothing', async ({ page }, testInfo) => {
            const collector = await loadPlayer(page, testInfo, { config: CONFIG_ERROR_EVENTS });
            await expect(page.locator(MARKER)).toHaveCount(1);
            await seekTo(page, 3);
            await expect(page.locator(SKIP_BUTTON)).toBeVisible();
            await page.locator(SKIP_BUTTON).click();
            await expect(page.locator(SKIP_BUTTON)).toHaveCount(0);
            expect(await currentTime(page)).toBeCloseTo(5, 1);
            await play(page);
            await expect.poll(() => currentTime(page)).toBeGreaterThan(5.5);
            await pause(page);
            expect(await webEventTypes(collector)).toEqual([]);
        });
    });

    test.describe('frame rules', () => {
        test('activates in a top-frame nocookie embed (iOS Duck Player) and mounts the button above the controls layer', async ({
            page,
        }, testInfo) => {
            const collector = await loadPlayer(page, testInfo, { url: EMBED_URL });
            await expect(page.locator(MARKER)).toHaveCount(1);
            expect(await requestsFor(collector, 'getConfig')).toHaveLength(1);

            await seekTo(page, 3);
            await expect(page.locator(`#player-controls > ${SKIP_BUTTON}`)).toBeVisible();
            await expect(page.locator(SKIP_BUTTON)).toHaveCSS('height', buttonHeight(testInfo));
            // Placed from the video's bottom-right corner; the layer here matches the video. Only Android runs the mobile
            // embed; the other projects load it as desktop-site Duck Player, which uses the fixed desktop spot.
            const mobile = testInfo.project.name === 'android';
            await expect(page.locator(SKIP_BUTTON)).toHaveCSS('bottom', mobile ? '16px' : '145px');
            await expect(page.locator(SKIP_BUTTON)).toHaveCSS('right', mobile ? '12px' : '20px');
            // Fails with "intercepts pointer events" if the layer sits over the button.
            await page.locator(SKIP_BUTTON).click();
            expect(await currentTime(page)).toBeCloseTo(5, 1);
        });

        test("desktop Duck Player: the button stays up in place when the embed's controls show or hide", async ({ page }, testInfo) => {
            test.skip(testInfo.project.name === 'android', 'Desktop-only: on mobile the embed button hides for the controls');
            await loadPlayer(page, testInfo, { url: EMBED_URL });
            await expect(page.locator(MARKER)).toHaveCount(1);
            // The embed's mobile controls layer, hidden for now; YouTube adds fadein while it shows (hover or pause).
            await page.evaluate(() => {
                const overlay = document.createElement('div');
                overlay.id = 'player-control-overlay';
                document.querySelector('#player-controls')?.append(overlay);
            });
            await seekTo(page, 3);
            const button = page.locator(SKIP_BUTTON);
            await expect(button).toBeVisible();
            await expect(button).toHaveCSS('bottom', '145px');
            await expect(button).toHaveCSS('right', '20px');
            await page.evaluate(() => document.querySelector('#player-control-overlay')?.classList.add('fadein'));
            await expect(button).toBeVisible();
            await expect(button).toHaveCSS('bottom', '145px');
            await expect(button).toHaveCSS('right', '20px');
        });

        test('activates in a nocookie embed framed by a nocookie page (macOS Duck Player)', async ({ page }, testInfo) => {
            await loadPlayer(page, testInfo, {
                url: EMBED_URL,
                framedBy: 'https://www.youtube-nocookie.com/player',
            });
            await expect(page.frameLocator('iframe').locator(MARKER)).toHaveCount(1);
        });

        test('Android: drives the Duck Player embed from the page', async ({ page }, testInfo) => {
            test.skip(testInfo.project.name !== 'android', 'Android-only: the other platforms run in the embed itself');
            const collector = await loadPlayer(page, testInfo, {
                url: EMBED_URL,
                framedBy: 'https://www.youtube-nocookie.com/player',
            });
            const frame = page.frameLocator('iframe');
            await expect(frame.locator(MARKER)).toHaveCount(1);
            // Android injects only into the top frame, so the embed must not run an instance of its own.
            expect(await requestsFor(collector, 'getConfig')).toHaveLength(1);
            const embedOutgoing = await page.frames()[1].evaluate(() => /** @type {any} */ (window).__playwright_01?.mocks.outgoing ?? []);
            expect(embedOutgoing.filter((/** @type {any} */ m) => m.payload.featureName === 'segmentSkip')).toEqual([]);

            await page.frames()[1].evaluate(() => {
                /** @type {HTMLVideoElement} */ (document.querySelector('video')).currentTime = 3;
            });
            await expect(frame.locator(`#player-controls > ${SKIP_BUTTON}`)).toBeVisible();
            await expect(frame.locator(SKIP_BUTTON)).toHaveCSS('height', '48px');
            const placement = () =>
                page.frames()[1].evaluate((selector) => {
                    const rect = (/** @type {Element} */ el) => {
                        const { bottom, right } = el.getBoundingClientRect();
                        return { bottom: Math.round(bottom), right: Math.round(right) };
                    };
                    const button = rect(/** @type {Element} */ (document.querySelector(selector)));
                    const video = rect(/** @type {Element} */ (document.querySelector('video')));
                    return { bottom: video.bottom - button.bottom, right: video.right - button.right };
                }, SKIP_BUTTON);
            await expect.poll(placement).toEqual({ bottom: 16, right: 12 });
            await frame.locator(SKIP_BUTTON).click();
            const time = await page
                .frames()[1]
                .evaluate(() => /** @type {HTMLVideoElement} */ (document.querySelector('video')).currentTime);
            expect(time).toBeCloseTo(5, 1);
        });

        test('stays inactive in an embed on a third-party site', async ({ page }, testInfo) => {
            await loadPlayer(page, testInfo, {
                url: EMBED_URL,
                framedBy: 'https://example.com/',
            });
            const frame = page.frameLocator('iframe');
            await expect(frame.locator('video')).toHaveJSProperty('readyState', 4);
            await expect(frame.locator(OVERLAY)).toHaveCount(0);
            const outgoing = await page.frames()[1].evaluate(() => /** @type {any} */ (window).__playwright_01?.mocks.outgoing ?? []);
            expect(outgoing.filter((/** @type {any} */ m) => m.payload.featureName === 'segmentSkip')).toEqual([]);
        });
    });
});
