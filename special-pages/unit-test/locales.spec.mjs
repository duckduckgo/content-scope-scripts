import { describe, it } from 'node:test';
import { deepEqual } from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

// The pages whose strings go through Smartling (see translations.mjs)
const pages = ['new-tab', 'history'];

/**
 * @param {string} page
 * @param {string} locale
 * @returns {Record<string, {title?: string}>}
 */
function readLocale(page, locale) {
    const url = new URL(`../pages/${page}/public/locales/${locale}/${page}.json`, import.meta.url);
    return JSON.parse(readFileSync(url, 'utf8'));
}

/** @param {string} title */
function placeholders(title) {
    return (title.match(/\{\w+\}/g) ?? []).sort();
}

for (const page of pages) {
    const en = readLocale(page, 'en');
    const locales = readdirSync(new URL(`../pages/${page}/public/locales/`, import.meta.url)).filter((locale) => locale !== 'en');

    describe(`${page} locales`, () => {
        it('English strings have no straight apostrophe right before a brace', () => {
            // Smartling parses strings as ICU MessageFormat, where '{ starts escaped text, so '{name}' is not a placeholder
            const broken = Object.entries(en)
                .filter(([, value]) => typeof value?.title === 'string' && /(^|[^'])'[{}]/.test(value.title))
                .map(([key]) => key);
            deepEqual(broken, [], "Use ‘{name}’ or “{name}” instead of '{name}'");
        });

        for (const locale of locales) {
            it(`${locale} keeps the same {placeholders} as English`, () => {
                const translated = readLocale(page, locale);
                const broken = Object.entries(en)
                    .filter(([key, value]) => typeof value?.title === 'string' && typeof translated[key]?.title === 'string')
                    .filter(([key, value]) => placeholders(value.title ?? '').join() !== placeholders(translated[key].title ?? '').join())
                    .map(([key]) => `${key}: ${translated[key].title}`);
                deepEqual(broken, []);
            });
        }
    });
}
