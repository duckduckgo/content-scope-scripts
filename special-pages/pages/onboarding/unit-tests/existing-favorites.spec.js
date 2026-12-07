import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existingSiteIds } from '../app/v4/data/existing-favorites.js';

/** @typedef {import('../types/onboarding.ts').TopSitesPickerSite} TopSitesPickerSite */

/** @type {TopSitesPickerSite} */
const gmail = { id: 'gmail', url: 'https://mail.google.com', title: 'Gmail', section: 'email' };
/** @type {TopSitesPickerSite} */
const youtube = { id: 'youtube', url: 'https://www.youtube.com', title: 'YouTube', section: 'popular' };
/** @type {TopSitesPickerSite} */
const bbcNews = { id: 'bbcNews', url: 'https://www.bbc.com/news', title: 'BBC News', section: 'popular' };

test('a favorite matches a site on the same host, ignoring www.', () => {
    assert.deepEqual(existingSiteIds([gmail, youtube], ['https://youtube.com/feed']), ['youtube']);
    assert.deepEqual(existingSiteIds([gmail, youtube], ['https://google.com']), []);
});

test('a site with a path needs the favorite under that path', () => {
    assert.deepEqual(existingSiteIds([bbcNews], ['https://www.bbc.com']), []);
    assert.deepEqual(existingSiteIds([bbcNews], ['https://www.bbc.com/newsround']), []);
    assert.deepEqual(existingSiteIds([bbcNews], ['https://bbc.com/news/world']), ['bbcNews']);
});
