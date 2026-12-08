import { describe, it } from 'node:test';
import { deepEqual } from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pagesRoot = join(repoRoot, 'special-pages', 'pages');
const injectedRoot = join(repoRoot, 'injected', 'src', 'locales');

/** Smartling reads these files as ICU, where an ASCII apostrophe before `{` or `}` quotes it as literal text. */
const ICU_QUOTED_BRACE = /'[{}]/;
const PLACEHOLDER = /\{[A-Za-z_]\w*\}/g;

function localeDirs() {
    const pageDirs = readdirSync(pagesRoot).map((page) => join(pagesRoot, page, 'public', 'locales'));
    const injectedDirs = readdirSync(injectedRoot).map((feature) => join(injectedRoot, feature));
    return [...pageDirs, ...injectedDirs].filter((dir) => existsSync(join(dir, 'en')));
}

/**
 * @param {string} path
 * @returns {[string, string][]}
 */
function titles(path) {
    const json = JSON.parse(readFileSync(path, 'utf8'));
    return Object.entries(json)
        .filter(([, value]) => typeof value?.title === 'string')
        .map(([key, value]) => /** @type {[string, string]} */ ([key, value.title]));
}

/** @param {string} text */
function placeholders(text) {
    return (text.match(PLACEHOLDER) ?? []).sort();
}

function englishFiles() {
    return localeDirs().flatMap((dir) => readdirSync(join(dir, 'en')).map((file) => ({ dir, file })));
}

describe('locale placeholders', () => {
    it('English strings do not put an ASCII apostrophe next to a brace', () => {
        const problems = englishFiles().flatMap(({ dir, file }) =>
            titles(join(dir, 'en', file))
                .filter(([, title]) => ICU_QUOTED_BRACE.test(title))
                .map(([key, title]) => `${join(dir, 'en', file)} ${key}: ${title}`),
        );
        deepEqual(problems, [], "Use typographic quotes (“{name}”) instead; Smartling treats '{ as an ICU escape");
    });

    it('every translation keeps the English placeholders', () => {
        const problems = englishFiles().flatMap(({ dir, file }) => {
            const english = new Map(titles(join(dir, 'en', file)));
            const locales = readdirSync(dir).filter((locale) => locale !== 'en' && existsSync(join(dir, locale, file)));
            return locales.flatMap((locale) =>
                titles(join(dir, locale, file))
                    .filter(([key, title]) => {
                        const source = english.get(key);
                        return source !== undefined && placeholders(title).join() !== placeholders(source).join();
                    })
                    .map(([key, title]) => `${join(dir, locale, file)} ${key}: ${title}`),
            );
        });
        deepEqual(problems, []);
    });
});
