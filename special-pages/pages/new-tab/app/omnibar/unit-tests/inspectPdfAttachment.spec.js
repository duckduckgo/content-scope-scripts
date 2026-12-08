import { equal } from 'node:assert/strict';
import { test } from 'node:test';
import { PDFDocument } from 'pdf-lib';
import { inspectPdfAttachment } from '../components/chat-tools/file-attachment/inspectPdfAttachment.js';

test('accepts a PDF at the page limit and rejects one over the limit', async () => {
    const pdf = await PDFDocument.create();
    pdf.addPage();
    pdf.addPage();
    const data = await pdf.saveAsBase64();
    equal(await inspectPdfAttachment(data, 2), null);
    equal(await inspectPdfAttachment(data, 1), 'fileTooManyPages');
});

test('reports a PDF that cannot be read', async () => {
    equal(await inspectPdfAttachment('bm90IGEgcGRm', 50), 'fileUnreadable');
});
