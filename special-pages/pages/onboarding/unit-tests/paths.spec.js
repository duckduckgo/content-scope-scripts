import { test } from 'node:test';
import assert from 'node:assert/strict';
import { knownReasons, parseReasonPaths } from '../app/paths.js';

const page = {
    order: ['makeDefaultSingle', 'systemSettings', 'customize', 'topSitesPicker', 'addressBarMode', 'searchOrChat'],
    before: ['welcome', 'getStarted'],
};

test('keeps known reasons and steps, in the page order, ignoring unknown ones one by one', () => {
    const reasonPaths = parseReasonPaths(
        /** @type {any} */ ({
            blockAds: { steps: ['searchOrChat', 'adBlocking', 'makeDefaultSingle'] },
            somethingNew: { steps: ['customize'] },
            browserPrivately: { steps: ['addressBarMode', 'customize', 'notAStep'] },
        }),
        page,
    );
    assert.deepEqual(reasonPaths, {
        blockAds: ['makeDefaultSingle', 'searchOrChat'],
        browserPrivately: ['customize', 'addressBarMode'],
    });
});

test('lists reasons in the page order, whatever the key order native sent', () => {
    const reasonPaths = parseReasonPaths({ blockAds: { steps: [] }, noAI: { steps: [] }, browserPrivately: { steps: [] } }, page);
    assert.deepEqual(knownReasons(reasonPaths), ['browserPrivately', 'noAI', 'blockAds']);
});

test('leaves out of each path the steps already shown before the reason screen', () => {
    const reasonPaths = parseReasonPaths(
        { noAI: { steps: ['makeDefaultSingle', 'customize'] } },
        { ...page, before: ['welcome', 'getStarted', 'makeDefaultSingle'] },
    );
    assert.deepEqual(reasonPaths, { noAI: ['customize'] });
});

test('missing, empty or malformed paths give no reasons', () => {
    assert.deepEqual(parseReasonPaths(undefined, page), {});
    assert.deepEqual(parseReasonPaths(null, page), {});
    assert.deepEqual(parseReasonPaths({}, page), {});
    assert.deepEqual(parseReasonPaths(/** @type {any} */ ({ noAI: {} }), page), { noAI: [] });
});
