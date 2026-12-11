import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSteps } from './checkout.mjs';

test('buildSteps runs prebuild then build', () => {
    assert.deepEqual(buildSteps({ prebuild: 'node types.mjs && node translations.mjs', build: 'node index.mjs' }), [
        'types.mjs',
        'translations.mjs',
        'index.mjs',
    ]);
});

test('buildSteps works without a prebuild', () => {
    assert.deepEqual(buildSteps({ build: 'node index.mjs' }), ['index.mjs']);
});

test('buildSteps refuses a step it cannot run with Node', () => {
    assert.throws(() => buildSteps({ prebuild: 'node types.mjs && npx tsc', build: 'node index.mjs' }), /"npx tsc" is not "node <script>"/);
});
