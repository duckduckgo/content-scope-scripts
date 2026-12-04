import { equal } from 'node:assert/strict';
import { test } from 'node:test';
import { promptSuggestionSet } from '../components/prompt-suggestions/promptSuggestionSet.js';

const empty = { hasText: false, imageCount: 0, fileCount: 0, otherAttachmentCount: 0, imageGenerationActive: false };

test('nothing attached shows no set', () => {
    equal(promptSuggestionSet(empty), null);
});

test('only images attached picks the image set', () => {
    equal(promptSuggestionSet({ ...empty, imageCount: 2 }), 'image');
});

test('only files attached picks the file set', () => {
    equal(promptSuggestionSet({ ...empty, fileCount: 1 }), 'file');
});

test('Create Image on with nothing attached picks the createImage set', () => {
    equal(promptSuggestionSet({ ...empty, imageGenerationActive: true }), 'createImage');
});

test('images and files together are mixed', () => {
    equal(promptSuggestionSet({ ...empty, imageCount: 1, fileCount: 1 }), null);
});

test('images or files alongside tabs or pasted text are mixed', () => {
    equal(promptSuggestionSet({ ...empty, imageCount: 1, otherAttachmentCount: 1 }), null);
    equal(promptSuggestionSet({ ...empty, fileCount: 1, otherAttachmentCount: 1 }), null);
});

test('tabs or pasted text alone show no set', () => {
    equal(promptSuggestionSet({ ...empty, otherAttachmentCount: 2 }), null);
});

test('an attachment while Create Image is on is mixed', () => {
    equal(promptSuggestionSet({ ...empty, imageGenerationActive: true, imageCount: 1 }), null);
    equal(promptSuggestionSet({ ...empty, imageGenerationActive: true, otherAttachmentCount: 1 }), null);
});

test('typed text hides every set', () => {
    equal(promptSuggestionSet({ ...empty, hasText: true, imageCount: 1 }), null);
    equal(promptSuggestionSet({ ...empty, hasText: true, fileCount: 1 }), null);
    equal(promptSuggestionSet({ ...empty, hasText: true, imageGenerationActive: true }), null);
});
