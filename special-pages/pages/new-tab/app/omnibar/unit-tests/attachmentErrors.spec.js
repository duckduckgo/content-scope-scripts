import { deepEqual, equal } from 'node:assert/strict';
import { test } from 'node:test';
import { rankAttachmentErrors, visibleAttachmentError } from '../components/chat-tools/attachments/attachmentErrors.js';

test('the newest error replaces the previous error, which returns while still applicable', () => {
    const files = { id: /** @type {const} */ ('fileLimit'), active: true };
    const tabs = { id: /** @type {const} */ ('tabLimit'), active: true };
    const unreadable = { id: /** @type {const} */ ('pageRead'), active: {} };
    const initial = rankAttachmentErrors([], [files], 0);
    const persistent = rankAttachmentErrors(initial, [files, tabs], 20);
    equal(visibleAttachmentError(persistent, true, 20)?.id, 'tabLimit');

    const mixed = rankAttachmentErrors(persistent, [files, tabs, unreadable], 100);
    equal(visibleAttachmentError(mixed, true, 6099)?.id, 'pageRead');
    equal(visibleAttachmentError(mixed, true, 6100)?.id, 'tabLimit');

    const afterRemoval = rankAttachmentErrors(mixed, [files, unreadable], 6200);
    equal(visibleAttachmentError(afterRemoval, true, 6200)?.id, 'fileLimit');
    deepEqual(rankAttachmentErrors(afterRemoval, [], 6300), []);
});

test('temporary errors expire and cannot replace a required notice', () => {
    const first = { id: /** @type {const} */ ('pageRead'), active: {} };
    const second = { id: /** @type {const} */ ('imageRead'), active: {} };
    const initial = rankAttachmentErrors([], [first], 0);
    const ranked = rankAttachmentErrors(initial, [first, second], 100);
    equal(visibleAttachmentError(ranked, true, 200), undefined);
    const sendFailure = rankAttachmentErrors([], [{ ...first, showWithRequired: true }], 0);
    equal(visibleAttachmentError(sendFailure, true, 200)?.id, 'pageRead');
    equal(visibleAttachmentError(ranked, false, 200)?.id, 'imageRead');
    equal(visibleAttachmentError(ranked, false, 6100), undefined);
});
