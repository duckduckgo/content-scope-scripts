import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { launchErrorSummary, renderProblems, renderWarnings, resolveInside, routeTarget, withBase } from './browser.mjs';

const root = resolve('served-root');

/** @param {Partial<import('./browser.mjs').Capture>} over */
function shot(over) {
    return {
        png: Buffer.alloc(0),
        outgoing: [],
        pageErrors: [],
        consoleErrors: [],
        requestErrors: [],
        blocked: [],
        text: 'Some text',
        height: 800,
        ...over,
    };
}

test('resolveInside maps a request path to a file under root', () => {
    assert.equal(resolveInside(root, '/new-tab/index.html'), join(root, 'new-tab', 'index.html'));
});

test('resolveInside refuses a path that climbs out of root', () => {
    assert.equal(resolveInside(root, '/../secret.txt'), null);
});

test('resolveInside refuses an encoded climb out of root', () => {
    assert.equal(resolveInside(root, '/%2e%2e/secret.txt'), null);
});

test('resolveInside refuses a backslash climb, as Windows would read it', () => {
    assert.equal(resolveInside(root, '/..%5Csecret.txt'), null);
});

test('resolveInside refuses a malformed escape', () => {
    assert.equal(resolveInside(root, '/%E0%A4%A'), null);
});

test('renderProblems reports an uncaught error by its first line', () => {
    assert.deepEqual(renderProblems('before', shot({ pageErrors: ['ReferenceError: React is not defined\n    at x'] })), [
        'before: uncaught ReferenceError: React is not defined',
    ]);
});

test('renderProblems reports a page with no text', () => {
    assert.deepEqual(renderProblems('after', shot({ text: '' })), ['after: page shows no text']);
});

test('renderProblems reports a script that failed to load', () => {
    const requestErrors = [{ status: '404', url: 'https://special-pages.invalid/new-tab/dist/index.js', type: 'script' }];
    assert.deepEqual(renderProblems('after', shot({ requestErrors })), [
        'after: script 404 https://special-pages.invalid/new-tab/dist/index.js',
    ]);
});

test('a missing image is a warning, not a problem', () => {
    const requestErrors = [
        { status: '404', url: 'https://special-pages.invalid/new-tab/this-does-note-exist?preferredSize=16', type: 'image' },
    ];
    assert.deepEqual(renderProblems('after', shot({ requestErrors })), []);
    assert.deepEqual(renderWarnings('after', shot({ requestErrors })), ['after: image 404 /new-tab/this-does-note-exist?preferredSize=16']);
});

test('a refused request to another origin is a warning', () => {
    assert.deepEqual(renderWarnings('after', shot({ blocked: ['https://www.youtube.com/watch'] })), [
        'after: blocked request to https://www.youtube.com/watch',
    ]);
});

/** @type {import('./pages.mjs').Page} */
const newTab = {
    name: 'new-tab',
    origin: 'https://special-pages.invalid',
    mount: '/new-tab/',
    platforms: ['macos'],
    states: { default: '' },
    stubs: {},
};
/** @type {import('./pages.mjs').Page} */
const duckPlayer = {
    name: 'duckplayer',
    origin: 'https://www.youtube-nocookie.com',
    mount: '/',
    platforms: ['macos'],
    states: { default: '' },
    stubs: { '/embed/': { contentType: 'text/html', body: 'stub' } },
};

test('routeTarget serves a local-origin path from the pages folder', () => {
    assert.deepEqual(routeTarget([newTab], root, new URL('https://special-pages.invalid/new-tab/dist/index.js')), {
        kind: 'file',
        path: join(root, 'new-tab', 'dist', 'index.js'),
    });
});

test('routeTarget serves a page with its own origin from its folder at its mount', () => {
    assert.deepEqual(routeTarget([newTab, duckPlayer], root, new URL('https://www.youtube-nocookie.com/dist/index.js')), {
        kind: 'file',
        path: join(root, 'duckplayer', 'dist', 'index.js'),
    });
});

test("routeTarget answers a page's stub before its files", () => {
    assert.deepEqual(routeTarget([duckPlayer], root, new URL('https://www.youtube-nocookie.com/embed/123')), {
        kind: 'stub',
        contentType: 'text/html',
        body: 'stub',
    });
});

test('routeTarget blocks an origin no page declares', () => {
    assert.deepEqual(routeTarget([newTab, duckPlayer], root, new URL('https://www.youtube.com/watch')), { kind: 'blocked' });
});

test('routeTarget forbids a climb out of the pages folder', () => {
    assert.deepEqual(routeTarget([newTab], root, new URL('https://special-pages.invalid/..%5Csecret.txt')), { kind: 'forbidden' });
});

test('withBase puts the base first in the head', () => {
    assert.equal(
        withBase('<html><head lang="en"><script src="./a.js"></script></head></html>', '/new-tab/'),
        '<html><head lang="en"><base href="/new-tab/"><script src="./a.js"></script></head></html>',
    );
});

test('withBase prepends the base to a document without a head', () => {
    assert.equal(withBase('<p>hi</p>', '/x/'), '<base href="/x/"><p>hi</p>');
});

test('launchErrorSummary keeps the words of a boxed launch error', () => {
    const message = [
        'browserType.launch: ',
        '╔══════════════════════════════════════════════════════╗',
        '║ Host system is missing dependencies to run browsers. ║',
        '║ Missing libraries:                                   ║',
        '║     libgtk-4.so.1                                    ║',
        '╚══════════════════════════════════════════════════════╝',
    ].join('\n');
    assert.equal(launchErrorSummary(message), 'Host system is missing dependencies to run browsers. Missing libraries: libgtk-4.so.1');
});
