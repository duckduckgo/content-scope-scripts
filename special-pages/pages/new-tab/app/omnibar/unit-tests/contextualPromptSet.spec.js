import { equal } from 'node:assert/strict';
import { test } from 'node:test';
import { contextualPromptSet } from '../components/contextual-prompts/contextualPromptSet.js';

const empty = { hasText: false, imageCount: 0, fileCount: 0, otherAttachmentCount: 0, imageGenerationActive: false };

test('nothing attached shows no set', () => {
    equal(contextualPromptSet(empty), null);
});

test('only images attached picks the image set', () => {
    equal(contextualPromptSet({ ...empty, imageCount: 2 }), 'image');
});

test('only files attached picks the file set', () => {
    equal(contextualPromptSet({ ...empty, fileCount: 1 }), 'file');
});

test('Create Image on with nothing attached picks the createImage set', () => {
    equal(contextualPromptSet({ ...empty, imageGenerationActive: true }), 'createImage');
});

test('images and files together are mixed', () => {
    equal(contextualPromptSet({ ...empty, imageCount: 1, fileCount: 1 }), null);
});

test('images or files alongside tabs or pasted text are mixed', () => {
    equal(contextualPromptSet({ ...empty, imageCount: 1, otherAttachmentCount: 1 }), null);
    equal(contextualPromptSet({ ...empty, fileCount: 1, otherAttachmentCount: 1 }), null);
});

test('tabs or pasted text alone show no set', () => {
    equal(contextualPromptSet({ ...empty, otherAttachmentCount: 2 }), null);
});

test('an attachment while Create Image is on is mixed', () => {
    equal(contextualPromptSet({ ...empty, imageGenerationActive: true, imageCount: 1 }), null);
    equal(contextualPromptSet({ ...empty, imageGenerationActive: true, otherAttachmentCount: 1 }), null);
});

test('typed text hides every set', () => {
    equal(contextualPromptSet({ ...empty, hasText: true, imageCount: 1 }), null);
    equal(contextualPromptSet({ ...empty, hasText: true, fileCount: 1 }), null);
    equal(contextualPromptSet({ ...empty, hasText: true, imageGenerationActive: true }), null);
});
