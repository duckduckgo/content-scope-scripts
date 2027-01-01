import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeStepDefinition } from '../app/v4/data/row-items.js';

const base = { id: 'customize', kind: 'settings', rows: ['bookmarks', 'session-restore', 'home-shortcut'] };

test('a null override keeps the page definition, as the old spread did', () => {
    assert.deepEqual(mergeStepDefinition(base, null), base);
});

test('unknown row ids from native are dropped', () => {
    assert.deepEqual(mergeStepDefinition(base, { rows: ['bookmarks', 'not-a-row', 'theme'] }).rows, ['bookmarks', 'theme']);
});
