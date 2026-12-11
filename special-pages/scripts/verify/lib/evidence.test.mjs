import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { afterReleaseChecks, checkExpectations, comparableMessages, userPath, isExpected, quoteArg, verdictFor } from './evidence.mjs';

test('quoteArg leaves a plain flag unquoted', () => {
    assert.equal(quoteArg('--platform'), '--platform');
});

test('quoteArg quotes a state with an ampersand', () => {
    assert.equal(quoteArg('omnibar.mode=ai&rmf=big'), '"omnibar.mode=ai&rmf=big"');
});

test('quoteArg quotes an empty state', () => {
    assert.equal(quoteArg(''), '""');
});

const macosCell = {
    id: 'customizer-open__macos__light',
    stateName: 'customizer-open',
    query: 'autoOpen=true',
    platform: 'macos',
    theme: /** @type {const} */ ('light'),
};
const windowsCell = {
    id: 'customizer-open__windows__light',
    stateName: 'customizer-open',
    query: 'autoOpen=true',
    platform: 'windows',
    theme: /** @type {const} */ ('light'),
};

test('isExpected matches every cell of a declared state', () => {
    assert.equal(isExpected(windowsCell, ['customizer-open']), true);
});

test('isExpected matches one cell by its id', () => {
    assert.equal(isExpected(windowsCell, ['customizer-open__macos__light']), false);
});

test('checkExpectations refuses a value that matches no cell', () => {
    assert.throws(() => checkExpectations(['customiser-open'], [macosCell, windowsCell]), /--expect customiser-open matches no cell/);
});

test('checkExpectations refuses none with other values', () => {
    assert.throws(() => checkExpectations(['none', 'customizer-open'], [macosCell]), /cannot be combined/);
});

test('checkExpectations accepts none on its own', () => {
    assert.doesNotThrow(() => checkExpectations(['none'], [macosCell]));
});

test('verdictFor a declared change that happened is EXPECTED', () => {
    assert.equal(verdictFor(true, true), 'EXPECTED');
});

test('verdictFor an undeclared change is UNEXPECTED', () => {
    assert.equal(verdictFor(true, false), 'UNEXPECTED');
});

test('verdictFor a declared change that did not happen is MISSING', () => {
    assert.equal(verdictFor(false, true), 'MISSING');
});

test('verdictFor no change, none declared, is UNCHANGED', () => {
    assert.equal(verdictFor(false, false), 'UNCHANGED');
});

test('afterReleaseChecks names the native app for each platform', () => {
    assert.deepEqual(afterReleaseChecks(['ios']), [
        "Check in the iOS browser (WKWebView on a device): the change, with the app's own data.",
    ]);
});

test('comparableMessages ignores the random request id', () => {
    const first = [{ payload: { method: 'initialSetup', id: 'aaa', params: {} } }];
    const second = [{ payload: { method: 'initialSetup', id: 'bbb', params: {} } }];
    assert.equal(comparableMessages(first), comparableMessages(second));
});

test('comparableMessages still sees a changed param', () => {
    const first = [{ payload: { method: 'widgets_setConfig', params: [{ id: 'favorites', visibility: 'visible' }] } }];
    const second = [{ payload: { method: 'widgets_setConfig', params: [{ id: 'favorites', visibility: 'hidden' }] } }];
    assert.notEqual(comparableMessages(first), comparableMessages(second));
});

test('userPath resolves a relative path against the folder npm was started in', () => {
    assert.equal(userPath('proofs', { INIT_CWD: resolve('repo-root') }), join(resolve('repo-root'), 'proofs'));
});

test('userPath keeps an absolute path', () => {
    assert.equal(userPath(resolve('elsewhere', 'proofs'), { INIT_CWD: resolve('repo-root') }), resolve('elsewhere', 'proofs'));
});
