import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pageNames } from './lib/pages.mjs';

// Each page's verify.mjs repeats the platforms its own code accepts. These tests read that code,
// so the two lists cannot drift apart silently: a page ignores a platform it does not accept.

const pagesDir = join(import.meta.dirname, '..', '..', 'pages');

/**
 * The first string array assigned to `name` after `anchor` in a page source file,
 * e.g. `const valid = ['windows', 'macos'];` inside `withPlatformName`.
 * @param {string} file - relative to special-pages/pages
 * @param {string} anchor
 * @param {string} name
 */
function arrayIn(file, anchor, name) {
    const source = readFileSync(join(pagesDir, file), 'utf8');
    const from = source.indexOf(anchor);
    if (from === -1) throw new Error(`no "${anchor}" in ${file}`);
    const match = new RegExp(`const ${name} = \\[([^\\]]*)\\]`).exec(source.slice(from));
    if (!match) throw new Error(`no "const ${name} = [...]" after "${anchor}" in ${file}`);
    return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

/** @param {string} page */
async function platformsOf(page) {
    return (await import(pathToFileURL(join(pagesDir, page, 'verify.mjs')).href)).default.platforms;
}

/** @param {string[]} list */
const sorted = (list) => [...list].sort();

test('every page with an integration build has a verify.mjs', () => {
    assert.deepEqual(
        pageNames().filter((name) => !existsSync(join(pagesDir, name, 'verify.mjs'))),
        [],
    );
});

test('new-tab platforms match app/settings.js', async () => {
    assert.deepEqual(sorted(await platformsOf('new-tab')), sorted(arrayIn('new-tab/app/settings.js', 'withPlatformName', 'valid')));
});

test('history platforms match app/Settings.js', async () => {
    assert.deepEqual(sorted(await platformsOf('history')), sorted(arrayIn('history/app/Settings.js', 'withPlatformName', 'valid')));
});

test('onboarding platforms match app/settings.js', async () => {
    assert.deepEqual(sorted(await platformsOf('onboarding')), sorted(arrayIn('onboarding/app/settings.js', 'withPlatformName', 'valid')));
});

test('release-notes platforms match app/settings.js', async () => {
    assert.deepEqual(
        sorted(await platformsOf('release-notes')),
        sorted(arrayIn('release-notes/app/settings.js', 'withPlatformName', 'valid')),
    );
});

test('special-error platforms match app/settings.js', async () => {
    assert.deepEqual(
        sorted(await platformsOf('special-error')),
        sorted(arrayIn('special-error/app/settings.js', 'withPlatformName', 'valid')),
    );
});

test('duckplayer platforms match app/settings.js', async () => {
    assert.deepEqual(sorted(await platformsOf('duckplayer')), sorted(arrayIn('duckplayer/app/settings.js', 'withPlatformName', 'valid')));
});

test('example platforms match src/inline.js', async () => {
    assert.deepEqual(sorted(await platformsOf('example')), sorted(arrayIn('example/src/inline.js', 'function isAllowed', 'allowed')));
});
