import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { resultRows } from './prove.mjs';

const dir = resolve('evidence');

test('resultRows flattens a Playwright JSON report into one row per test and project', () => {
    const report = {
        suites: [
            {
                title: 'customizer.spec.mjs',
                specs: [
                    {
                        title: 'hides a widget',
                        tests: [
                            {
                                projectName: 'macos',
                                results: [
                                    {
                                        status: 'failed',
                                        errors: [{ message: 'Error: expected 1\nmore detail' }],
                                        attachments: [
                                            { name: 'messages', path: join(dir, 'artifacts', 'test-results', 'a', 'messages.json') },
                                            { name: 'inline', body: 'e30=' },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
                suites: [],
            },
        ],
    };
    assert.deepEqual(resultRows(report, dir), [
        {
            title: 'customizer.spec.mjs › hides a widget',
            project: 'macos',
            status: 'failed',
            evidence: [{ name: 'messages', path: 'artifacts/test-results/a/messages.json' }],
            error: 'Error: expected 1',
        },
    ]);
});
