import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareLockfiles, sameRender } from './doctor.mjs';

test('compareLockfiles passes when installed versions match', () => {
    const result = compareLockfiles(
        { packages: { '': {}, 'node_modules/preact': { version: '10.0.0' } } },
        { packages: { 'node_modules/preact': { version: '10.0.0' } } },
    );
    assert.deepEqual(result, { missing: [], mismatched: [] });
});

test('compareLockfiles reports a package that is not installed', () => {
    const result = compareLockfiles({ packages: { 'node_modules/preact': { version: '10.0.0' } } }, { packages: {} });
    assert.deepEqual(result.missing, ['node_modules/preact']);
});

test('compareLockfiles reports a package at another version', () => {
    const result = compareLockfiles(
        { packages: { 'node_modules/preact': { version: '10.1.0' } } },
        { packages: { 'node_modules/preact': { version: '10.0.0' } } },
    );
    assert.deepEqual(result.mismatched, ['node_modules/preact 10.0.0 != 10.1.0']);
});

test('compareLockfiles skips optional packages, such as another platform binary', () => {
    const result = compareLockfiles(
        { packages: { 'node_modules/@esbuild/win32-x64': { version: '0.28.2', optional: true } } },
        { packages: {} },
    );
    assert.deepEqual(result, { missing: [], mismatched: [] });
});

test('compareLockfiles ignores workspace entries outside node_modules', () => {
    const result = compareLockfiles({ packages: { 'special-pages': { version: '1.0.0' } } }, { packages: {} });
    assert.deepEqual(result, { missing: [], mismatched: [] });
});

test('sameRender matches identical pixels and messages', () => {
    const a = { png: Buffer.from([1, 2, 3]), outgoing: [{ payload: { method: 'initialSetup', id: 'a' } }] };
    const b = { png: Buffer.from([1, 2, 3]), outgoing: [{ payload: { method: 'initialSetup', id: 'b' } }] };
    assert.equal(sameRender(a, b), true);
});

test('sameRender tells apart renders that differ only in messages', () => {
    const a = { png: Buffer.from([1, 2, 3]), outgoing: [] };
    const b = { png: Buffer.from([1, 2, 3]), outgoing: [{ payload: { method: 'reportPageException' } }] };
    assert.equal(sameRender(a, b), false);
});
