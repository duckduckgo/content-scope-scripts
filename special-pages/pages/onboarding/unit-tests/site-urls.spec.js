import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSiteUrl } from '../app/v4/data/site-urls.js';

/** @type {import('../types/onboarding.ts').TopSitesPickerSite} */
const store = {
    id: 'store',
    url: 'https://store.example',
    urlByRegion: { GB: 'https://store.example.co.uk' },
    urlTemplate: 'https://{locale}.store.example',
    title: 'Store',
    section: 'popular',
};

test('the region entry wins over the template, and the template over url', () => {
    assert.equal(resolveSiteUrl(store, { region: 'gb', locale: 'de' }), 'https://store.example.co.uk');
    assert.equal(resolveSiteUrl(store, { region: 'KE', locale: 'sv' }), 'https://sv.store.example');
    assert.equal(resolveSiteUrl(store, {}), 'https://store.example');
});
