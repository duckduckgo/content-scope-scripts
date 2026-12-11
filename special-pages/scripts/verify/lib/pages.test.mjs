import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    browserFor,
    browserNote,
    buildMatrix,
    cellId,
    cellUrl,
    contextOptions,
    parseList,
    proofProject,
    resolveState,
    urlPlatform,
} from './pages.mjs';

/** @type {import('./pages.mjs').Page} */
const newTab = {
    name: 'new-tab',
    origin: 'https://special-pages.invalid',
    mount: '/new-tab/',
    platforms: ['macos', 'windows'],
    states: { default: '', 'customizer-open': 'autoOpen=true' },
    stubs: {},
};

test('resolveState looks up a named state', () => {
    assert.deepEqual(resolveState(newTab, 'customizer-open'), { stateName: 'customizer-open', query: 'autoOpen=true' });
});

test('resolveState passes a raw query through, without a leading question mark', () => {
    assert.deepEqual(resolveState(newTab, '?omnibar.mode=ai&rmf=big'), { stateName: null, query: 'omnibar.mode=ai&rmf=big' });
});

test('resolveState refuses an unknown state name and lists the known ones', () => {
    assert.throws(
        () => resolveState(newTab, 'customiser-open'),
        /new-tab has no state "customiser-open". States: default, customizer-open/,
    );
});

test('resolveState refuses a query that sets the platform', () => {
    assert.throws(() => resolveState(newTab, 'platform=ios&rmf=big'), /use --platform instead/);
});

test('parseList splits a comma list and trims values', () => {
    assert.deepEqual(parseList('macos, windows', ['macos', 'windows'], 'platform'), ['macos', 'windows']);
});

test('parseList refuses a platform the page does not support', () => {
    assert.throws(() => parseList('ios', ['macos', 'windows'], 'platform'), /--platform ios is not one of: macos, windows/);
});

test('cellId uses the state name when there is one', () => {
    assert.equal(cellId({ stateName: 'customizer-open', query: 'autoOpen=true' }, 'macos', 'dark'), 'customizer-open__macos__dark');
});

test('cellId keeps two raw queries apart when their readable parts match', () => {
    assert.notEqual(
        cellId({ stateName: null, query: 'a=1&b=2' }, 'macos', 'light'),
        cellId({ stateName: null, query: 'a=1/b=2' }, 'macos', 'light'),
    );
});

test('buildMatrix crosses states, platforms and themes in order', () => {
    const cells = buildMatrix([{ stateName: 'default', query: '' }], ['macos', 'windows'], ['light']);
    assert.deepEqual(
        cells.map((c) => c.id),
        ['default__macos__light', 'default__windows__light'],
    );
});

test('cellUrl serves the page at its mount and adds the platform', () => {
    const cell = { id: 'x', stateName: null, query: 'omnibar.mode=ai', platform: 'windows', theme: /** @type {const} */ ('light') };
    assert.equal(cellUrl(newTab, cell), 'https://special-pages.invalid/new-tab/?omnibar.mode=ai&platform=windows');
});

test('cellUrl serves a page from its own origin when it declares one', () => {
    const duckPlayer = { ...newTab, name: 'duckplayer', origin: 'https://www.youtube-nocookie.com', mount: '/' };
    const cell = { id: 'x', stateName: 'default', query: 'videoID=123', platform: 'ios', theme: /** @type {const} */ ('light') };
    assert.equal(cellUrl(duckPlayer, cell), 'https://www.youtube-nocookie.com/?videoID=123&platform=ios');
});

test('urlPlatform uses the project platform when the page supports it', () => {
    assert.equal(urlPlatform(['macos', 'windows'], 'windows', 'integration'), 'windows');
});

test('urlPlatform falls back to integration for a page that only has that, in the integration project', () => {
    assert.equal(urlPlatform(['integration'], 'windows', 'integration'), 'integration');
});

test('urlPlatform returns null for a platform the page does not support', () => {
    assert.equal(urlPlatform(['macos', 'windows'], 'android', 'android'), null);
});

// A stand-in for special-pages/playwright.config.js projects.
const projects = [
    { name: 'windows', use: { defaultBrowserType: 'chromium', isMobile: false, injectName: 'windows', platform: 'windows' } },
    { name: 'macos', use: { defaultBrowserType: 'webkit', isMobile: false, injectName: 'apple', platform: 'macos' } },
    {
        name: 'ios',
        use: { defaultBrowserType: 'webkit', isMobile: true, viewport: { width: 390, height: 664 }, injectName: 'apple', platform: 'ios' },
    },
];

test('browserFor uses WebKit for a WebKit project when WebKit starts', () => {
    assert.equal(browserFor(projects[1], true), 'webkit');
});

test('browserFor falls back to Chromium when WebKit does not start', () => {
    assert.equal(browserFor(projects[1], false), 'chromium');
});

test('browserFor uses Chromium for a platform with no project', () => {
    assert.equal(browserFor(null, true), 'chromium');
});

test("contextOptions gives a phone platform its project's device, without the test options", () => {
    assert.deepEqual(contextOptions('ios', { width: 1280, height: 800 }, projects), {
        isMobile: true,
        viewport: { width: 390, height: 664 },
    });
});

test('contextOptions renders a desktop platform at the given viewport', () => {
    assert.deepEqual(contextOptions('windows', { width: 1000, height: 700 }, projects), {
        viewport: { width: 1000, height: 700 },
        deviceScaleFactor: 1,
    });
});

test("proofProject copies the integration project's options and sets the browser", () => {
    assert.deepEqual(proofProject('macos', false, projects), {
        name: 'macos',
        use: { isMobile: false, injectName: 'apple', platform: 'macos', browserName: 'chromium' },
    });
});

test('proofProject refuses a project the integration config does not have', () => {
    assert.throws(() => proofProject('android', true, projects), /has no "android" project/);
});

test('browserNote says which platforms fell back from WebKit, and why', () => {
    assert.equal(
        browserNote(['macos', 'windows'], { browser: null, reason: 'WebKit is not installed' }, projects),
        'macos rendered in Chromium, not WebKit as in special-pages/playwright.config.js: WebKit is not installed.',
    );
});
