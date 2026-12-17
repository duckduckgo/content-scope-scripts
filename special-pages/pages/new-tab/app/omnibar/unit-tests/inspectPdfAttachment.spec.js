import { equal } from 'node:assert/strict';
import { test } from 'node:test';
import { inspectPdfAttachment } from '../components/chat-tools/file-attachment/inspectPdfAttachment.js';

test('accepts a PDF at the native page count limit and rejects one over it', async () => {
    const service = { inspectPdf: () => Promise.resolve(/** @type {const} */ ({ status: 'readable', pageCount: 2 })) };
    equal(await inspectPdfAttachment('JVBERg==', 2, service), null);
    equal(await inspectPdfAttachment('JVBERg==', 1, service), 'fileTooManyPages');
});

for (const status of /** @type {const} */ (['unreadable', 'encrypted'])) {
    test(`reports an ${status} PDF with its own error`, async () => {
        const service = { inspectPdf: () => Promise.resolve({ status }) };
        equal(await inspectPdfAttachment('JVBERg==', 50, service), status === 'encrypted' ? 'fileEncrypted' : 'fileUnreadable');
    });
}

test('skips inspection when native rejects the request', async () => {
    const service = {
        inspectPdf: () => Promise.reject(new Error('Unknown method')),
    };
    equal(await inspectPdfAttachment('JVBERg==', 50, service), null);
});

test('skips inspection when native does not reply', async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const service = { inspectPdf: () => new Promise(() => {}) };
    const pending = inspectPdfAttachment('JVBERg==', 50, service);
    t.mock.timers.tick(3000);
    equal(await pending, null);
});
