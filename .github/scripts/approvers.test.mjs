import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import {
    REVIEW_VALIDATION,
    parseOwnersFile,
    withReviewValidation,
    patternToRegex,
    ownersFor,
    filesNeedingApprovers,
    ownersToResolve,
    uncoveredFiles,
    currentApprovers,
    isAutoApprovable,
    pickReviewers,
    parseDenyList,
    validateOwnersFile,
} from './approvers.mjs';
import { FIXTURE_CODEOWNERS, FIXTURE_APPROVERS, FIXTURE_REQUIRED_TEAMS, fixtureMembers } from './approvers-fixtures.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const codeownersRules = parseOwnersFile(FIXTURE_CODEOWNERS);
const rules = withReviewValidation(parseOwnersFile(FIXTURE_APPROVERS), 'example-org', FIXTURE_REQUIRED_TEAMS);
const fallbackOwners = rules[rules.length - 1].owners;
const membersOf = fixtureMembers();
for (const team of FIXTURE_REQUIRED_TEAMS) {
    if (!membersOf.has(`@example-org/${team}`)) throw new Error(`fixture is missing ${team}`);
}

describe('real CODEOWNERS and APPROVERS', () => {
    const repoFiles = execFileSync('git', ['ls-files'], { cwd: repoRoot, encoding: 'utf8' }).split('\n').filter(Boolean);
    const readRepoFile = (file) => fs.readFileSync(path.join(repoRoot, file), 'utf8');

    it('have no problems GitHub would report', () => {
        assert.deepEqual(validateOwnersFile(readRepoFile('.github/APPROVERS'), repoFiles), []);
        assert.deepEqual(validateOwnersFile(readRepoFile('CODEOWNERS'), repoFiles), []);
    });

    it('list the same dax paths in the same order', () => {
        const daxPaths = parseOwnersFile(readRepoFile('CODEOWNERS'))
            .filter((rule) => rule.owners.includes('@daxtheduck'))
            .map((rule) => rule.pattern);
        const approverPaths = parseOwnersFile(readRepoFile('.github/APPROVERS')).map((rule) => rule.pattern);
        assert.deepEqual(approverPaths, daxPaths);
    });

    it('name only dax in CODEOWNERS, and at least one human on every APPROVERS line', () => {
        for (const rule of parseOwnersFile(readRepoFile('CODEOWNERS'))) {
            if (rule.owners.includes('@daxtheduck')) assert.deepEqual(rule.owners, ['@daxtheduck'], rule.pattern);
        }
        for (const rule of parseOwnersFile(readRepoFile('.github/APPROVERS'))) {
            assert.ok(
                rule.owners.some((owner) => owner !== '@daxtheduck'),
                rule.pattern,
            );
        }
    });
});

describe('validateOwnersFile', () => {
    it('reports missing owners, malformed owners and unmatched patterns', () => {
        const text = '# comment\nsrc/\nindex.js someone@example.com\nmissing/ @example-org/team';
        assert.deepEqual(validateOwnersFile(text, ['src/a.js', 'index.js']), [
            'line 2 (src/): no owners',
            'line 3 (index.js): "someone@example.com" is not @user or @org/team',
            'line 4 (missing/): matches no files',
        ]);
    });
});

describe('patternToRegex', () => {
    const matches = (pattern, file) => patternToRegex(pattern).test(file);

    it('matches unanchored names at any depth', () => {
        assert.equal(matches('package.json', 'package.json'), true);
        assert.equal(matches('package.json', 'injected/package.json'), true);
    });

    it('anchors patterns with a leading slash or a slash before the end', () => {
        assert.equal(matches('/CODEOWNERS', 'CODEOWNERS'), true);
        assert.equal(matches('/CODEOWNERS', 'docs/CODEOWNERS'), false);
        assert.equal(matches('Sources/', 'Sources/a/b.js'), true);
        assert.equal(matches('injected/src/canvas.js', 'other/injected/src/canvas.js'), false);
    });

    it('keeps * within one path segment', () => {
        assert.equal(matches('injected/unit-test/broker-protection*', 'injected/unit-test/broker-protection-actions.spec.js'), true);
        assert.equal(matches('injected/unit-test/broker-protection*', 'injected/unit-test/other.js'), false);
        assert.equal(matches('src/fingerprinting-*', 'src/fingerprinting-x/a.js'), true);
    });
});

describe('ownersFor', () => {
    it('uses the last matching line', () => {
        assert.ok(ownersFor(rules, 'src/features/click.js')?.includes('@click-outsider'));
        assert.ok(!ownersFor(rules, 'src/features/other.js')?.includes('@click-outsider'));
    });

    it('matches REVIEW_VALIDATION only with the required teams', () => {
        assert.deepEqual(ownersFor(rules, REVIEW_VALIDATION), [
            '@example-org/owners',
            '@example-org/platform-a',
            '@example-org/platform-b',
        ]);
        assert.equal(ownersFor(rules, 'README.md'), null);
    });
});

describe('filesNeedingApprovers', () => {
    it('keeps only files dax owns in CODEOWNERS', () => {
        assert.deepEqual(
            filesNeedingApprovers(codeownersRules, ['src/features/a.js', 'src/other.js', '.github/APPROVERS', 'injected/package.json']),
            ['src/features/a.js', 'injected/package.json'],
        );
    });
});

describe('ownersToResolve', () => {
    it('lists owners without dax', () => {
        const owners = ownersToResolve(rules, ['package.json', 'src/features/click.js']);
        assert.ok(owners.includes('@click-outsider'));
        assert.ok(!owners.includes('@daxtheduck'));
    });
});

describe('uncoveredFiles', () => {
    const needed = ['src/features/click.js', REVIEW_VALIDATION];

    it('leaves REVIEW_VALIDATION when the only approver is outside the required teams', () => {
        assert.deepEqual(uncoveredFiles(rules, membersOf, needed, ['click-outsider']), [REVIEW_VALIDATION]);
    });

    it('is empty when an owner in a required team approves', () => {
        assert.deepEqual(uncoveredFiles(rules, membersOf, needed, ['click-lead']), []);
    });

    it('lets a required team member cover REVIEW_VALIDATION for another owner', () => {
        assert.deepEqual(uncoveredFiles(rules, membersOf, needed, ['click-outsider', 'a-one']), []);
    });

    it('ignores login case', () => {
        assert.deepEqual(uncoveredFiles(rules, membersOf, needed, ['Click-Lead']), []);
    });
});

describe('currentApprovers', () => {
    const review = (login, state, commitId = 'head') => ({ user: { login }, state, commit_id: commitId });

    it('counts approvals of earlier commits, as branch protection does', () => {
        assert.deepEqual(currentApprovers([review('owner-one', 'APPROVED', 'old')], ['author']), ['owner-one']);
    });

    it('ignores the author and dax', () => {
        assert.deepEqual(currentApprovers([review('Author', 'APPROVED'), review('daxtheduck', 'APPROVED')], ['author']), []);
    });

    it('uses the latest verdict, not later comments', () => {
        assert.deepEqual(currentApprovers([review('owner-one', 'APPROVED'), review('owner-one', 'COMMENTED')], []), ['owner-one']);
        assert.deepEqual(currentApprovers([review('owner-one', 'APPROVED'), review('owner-one', 'CHANGES_REQUESTED')], []), []);
        assert.deepEqual(currentApprovers([review('owner-one', 'DISMISSED')], []), []);
    });
});

describe('isAutoApprovable', () => {
    it('allows only files on a line with @daxtheduck', () => {
        assert.equal(isAutoApprovable(rules, 'package.json'), true);
        assert.equal(isAutoApprovable(rules, 'injected/package.json'), true);
        assert.equal(isAutoApprovable(rules, 'src/features/a.js'), false);
        assert.equal(isAutoApprovable(rules, REVIEW_VALIDATION), false);
    });
});

describe('pickReviewers', () => {
    const pick = (files, excluded = [], openRequests = new Map()) =>
        pickReviewers({ approverRules: rules, membersOf, files, excluded, openRequests, fallbackOwners });

    it('prefers a named owner who also passes review_validation', () => {
        assert.deepEqual(pick(['src/features/click.js', REVIEW_VALIDATION]).reviewers, ['click-lead']);
    });

    it('pairs a named owner outside the required teams with a required team member', () => {
        const { reviewers, unassignable } = pick(['src/features/click.js', REVIEW_VALIDATION], ['click-lead']);
        assert.equal(reviewers.length, 2);
        assert.equal(reviewers[0], 'click-outsider');
        assert.deepEqual(unassignable, []);
    });

    it('asks a file owner, not just any required team member, to cover REVIEW_VALIDATION', () => {
        const { reviewers } = pickReviewers({
            approverRules: rules,
            membersOf,
            files: [REVIEW_VALIDATION],
            allFiles: ['src/features/a.js', REVIEW_VALIDATION],
            excluded: ['click-lead'],
            openRequests: new Map(),
            fallbackOwners,
        });
        assert.deepEqual(reviewers, ['owner-one']);
    });

    it('treats the required teams as equal and picks the fewest open requests', () => {
        const openRequests = new Map([
            ['owner-one', 2],
            ['owner-two', 1],
            ['click-lead', 3],
        ]);
        assert.deepEqual(pick(['src/platform.js', REVIEW_VALIDATION], [], openRequests).reviewers, ['a-one']);
    });

    it('never picks excluded people, and reports files nobody can be asked to approve', () => {
        const everyone = [...new Set([...membersOf.values()].flat())];
        assert.deepEqual(pick(['src/features/a.js'], everyone), { reviewers: [], unassignable: ['src/features/a.js'] });
    });
});

describe('parseDenyList', () => {
    it('accepts commas, spaces and @', () => {
        assert.deepEqual(parseDenyList('@Lead-One, lead-two\nlead-three'), ['lead-one', 'lead-two', 'lead-three']);
        assert.deepEqual(parseDenyList(undefined), []);
    });
});
