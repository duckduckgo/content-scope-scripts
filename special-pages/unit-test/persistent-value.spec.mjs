import { describe, it } from 'node:test';
import { equal } from 'node:assert/strict';
import { PersistentValue } from '../pages/new-tab/app/tabs/PersistentValue.js';

describe('PersistentValue.clear', () => {
    it('removes every entry and bumps the version', () => {
        const store = new PersistentValue();
        store.update({ id: '01', value: 'a' });
        store.update({ id: '02', value: 'b' });
        equal(store.version, 0);

        store.clear();

        equal(store.byId('01'), null);
        equal(store.byId('02'), null);
        equal(store.version, 1);
    });

    it('leaves the version alone for other changes', () => {
        const store = new PersistentValue();
        store.update({ id: '01', value: 'a' });
        store.updateAll({ value: 'b' });
        store.prune({ preserve: [] });
        equal(store.version, 0);
    });
});
