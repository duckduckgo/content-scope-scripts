import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { run } from './approvers-workflow.mjs';
import { ON_BEHALF_MARKER } from './approvers.mjs';
import { FIXTURE_CODEOWNERS, FIXTURE_APPROVERS, FIXTURE_REQUIRED_TEAMS, fixtureMembers } from './approvers-fixtures.mjs';

const HEAD = 'head-sha';

function makeWorkspace() {
    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'approvers-'));
    fs.mkdirSync(path.join(workspace, '.github'));
    fs.writeFileSync(path.join(workspace, 'CODEOWNERS'), FIXTURE_CODEOWNERS);
    fs.writeFileSync(path.join(workspace, '.github/APPROVERS'), FIXTURE_APPROVERS);
    fs.writeFileSync(path.join(workspace, '.github/REQUIRED_TEAMS'), FIXTURE_REQUIRED_TEAMS.join('\n'));
    return workspace;
}

const review = (login, state, commitId = HEAD, id = 1, body = '') => ({ id, user: { login }, state, commit_id: commitId, body });
const daxOnBehalf = (commitId = HEAD) => review('daxtheduck', 'APPROVED', commitId, 99, ON_BEHALF_MARKER);

/**
 * Runs the workflow against a fake GitHub API and returns the actions it took.
 * @param {{ reviews?: object[], requested?: string[], files?: string[], author?: string, hourly?: boolean, events?: object[], fork?: boolean, draft?: boolean, noWriteAccess?: string[], changedFiles?: number, missingTeams?: string[] }} [options]
 */
async function simulate({
    reviews = [],
    requested = [],
    files = ['src/features/click.js'],
    author = 'pr-author',
    hourly = false,
    events = [],
    fork = false,
    draft = false,
    noWriteAccess = ['outside-reviewer'],
    changedFiles = files.length,
    missingTeams = [],
} = {}) {
    /** @type {unknown[][]} */
    const actions = [];
    const members = fixtureMembers();
    members.set('@example-org/owners', [...(members.get('@example-org/owners') || []), 'outside-reviewer']);
    for (const team of missingTeams) members.delete(team);
    const pr = {
        number: 7,
        state: 'open',
        draft,
        head: { sha: HEAD, repo: { full_name: fork ? 'someone/content-scope-scripts' : 'example-org/content-scope-scripts' } },
        user: { login: author },
        requested_reviewers: requested.map((login) => ({ login })),
        updated_at: '2026-01-01T00:00:00Z',
        changed_files: changedFiles,
    };
    const github = {
        rest: {
            pulls: {
                get: () => Promise.resolve({ data: pr }),
                listFiles: 'listFiles',
                listReviews: 'listReviews',
                list: 'list',
                createReview: (args) =>
                    Promise.resolve(actions.push(['approve', args.body.includes(ON_BEHALF_MARKER) ? 'on behalf' : 'other'])),
                dismissReview: (args) => Promise.resolve(actions.push(['dismiss', args.review_id])),
                requestReviewers: (args) => Promise.resolve(actions.push(['request', args.reviewers])),
            },
            teams: { listMembersInOrg: 'listMembersInOrg' },
            issues: { listEvents: 'listEvents' },
            repos: {
                getCommit: () => Promise.resolve({ data: { author: { login: author }, committer: { login: 'web-flow' } } }),
                getCollaboratorPermissionLevel: ({ username }) =>
                    Promise.resolve({ data: { permission: noWriteAccess.includes(username) ? 'read' : 'write' } }),
            },
        },
        paginate: (method, args) => {
            if (method === 'listFiles') return Promise.resolve(files.map((filename) => ({ filename })));
            if (method === 'listReviews') return Promise.resolve(reviews);
            if (method === 'listEvents') return Promise.resolve(events);
            if (method === 'list') return Promise.resolve([pr]);
            if (method === 'listMembersInOrg') {
                const team = members.get(`@${args.org}/${args.team_slug}`);
                if (!team) return Promise.reject(Object.assign(new Error('Not Found'), { status: 404 }));
                return Promise.resolve(team.map((login) => ({ login })));
            }
            return Promise.reject(new Error(`Unexpected call ${method}`));
        },
    };
    const core = {
        warning: (message) => actions.push(['warning', message]),
        error: (message) => actions.push(['error', message]),
        setFailed: (message) => actions.push(['failed', message]),
    };
    const context = {
        repo: { owner: 'example-org', repo: 'content-scope-scripts' },
        payload: hourly ? {} : { workflow_run: { head_sha: HEAD, pull_requests: [{ number: 7 }] } },
    };
    const log = console.log;
    console.log = () => {};
    try {
        await run({ github, context, core, workspace: makeWorkspace(), denyList: 'owner-one, a-one' });
    } finally {
        console.log = log;
    }
    return actions;
}

describe('approvers workflow', () => {
    it('requests one named owner who also passes review_validation', async () => {
        assert.deepEqual(await simulate(), [['request', ['click-lead']]]);
    });

    it('never requests someone on the deny list', async () => {
        assert.deepEqual(await simulate({ files: ['src/features/other.js'] }), [['request', ['click-lead']]]);
    });

    it('approves on behalf of an owner in a required team', async () => {
        assert.deepEqual(await simulate({ reviews: [review('click-lead', 'APPROVED')] }), [['approve', 'on behalf']]);
    });

    it('counts an approval of an earlier commit, as branch protection does', async () => {
        assert.deepEqual(await simulate({ reviews: [review('click-lead', 'APPROVED', 'old')] }), [['approve', 'on behalf']]);
    });

    it('keeps its approval after a push while the owner approval stands', async () => {
        assert.deepEqual(await simulate({ reviews: [review('click-lead', 'APPROVED', 'old'), daxOnBehalf('old')] }), []);
    });

    it('waits for a required team member when the owner is outside the required teams', async () => {
        assert.deepEqual(await simulate({ reviews: [review('click-outsider', 'APPROVED')] }), [['request', ['click-lead']]]);
    });

    it('approves once a required team member also approves', async () => {
        const reviews = [review('click-outsider', 'APPROVED', HEAD, 1), review('b-one', 'APPROVED', HEAD, 2)];
        assert.deepEqual(await simulate({ reviews }), [['approve', 'on behalf']]);
    });

    it('ignores approvals from people without write access', async () => {
        assert.deepEqual(await simulate({ reviews: [review('outside-reviewer', 'APPROVED')] }), [['request', ['click-lead']]]);
    });

    it('dismisses its approval when the owner requests changes, without asking someone new', async () => {
        const reviews = [review('click-lead', 'APPROVED', HEAD, 1), daxOnBehalf(), review('click-lead', 'CHANGES_REQUESTED', HEAD, 2)];
        assert.deepEqual(await simulate({ reviews }), [['dismiss', 99]]);
    });

    it('keeps an approval dax gave with no human on files APPROVERS allows', async () => {
        const reviews = [review('daxtheduck', 'APPROVED', HEAD, 5)];
        assert.deepEqual(await simulate({ reviews, author: 'dependabot[bot]', files: ['package.json', 'package-lock.json'] }), []);
    });

    it('dismisses an approval dax gave with no human once the PR touches other dax files', async () => {
        const reviews = [review('daxtheduck', 'APPROVED', HEAD, 5)];
        assert.deepEqual(await simulate({ reviews, files: ['package.json', 'src/features/other.js'] }), [
            ['dismiss', 5],
            ['request', ['click-lead']],
        ]);
    });

    it('does nothing for files dax does not own', async () => {
        assert.deepEqual(await simulate({ files: ['README.md', '.github/APPROVERS'] }), []);
    });

    it('skips forks, drafts and PRs dax opened', async () => {
        assert.deepEqual(await simulate({ fork: true }), []);
        assert.deepEqual(await simulate({ draft: true }), []);
        assert.deepEqual(await simulate({ author: 'daxtheduck' }), []);
    });

    it('does not ask again when a suitable reviewer is already requested', async () => {
        assert.deepEqual(await simulate({ requested: ['owner-two'] }), []);
    });

    it('does not ask whoever wrote the head commit', async () => {
        assert.deepEqual(await simulate({ author: 'click-lead' }), [['request', ['click-outsider', 'owner-two']]]);
    });

    it('does not ask again someone who declined', async () => {
        const events = [{ event: 'review_request_removed', actor: { login: 'click-lead' }, requested_reviewer: { login: 'click-lead' } }];
        assert.deepEqual(await simulate({ events }), [['request', ['click-outsider', 'owner-two']]]);
    });

    it('leaves PRs dax already asked about to the event runs in the hourly run', async () => {
        const events = [{ event: 'review_requested', actor: { login: 'daxtheduck' }, requested_reviewer: { login: 'b-one' } }];
        assert.deepEqual(await simulate({ hourly: true, events }), []);
        assert.deepEqual(await simulate({ hourly: true }), [['request', ['click-lead']]]);
    });

    it('does not approve when the API cannot list every file', async () => {
        const actions = await simulate({ reviews: [review('click-lead', 'APPROVED')], changedFiles: 5000 });
        assert.equal(actions[0][0], 'warning');
        assert.ok(!actions.some(([action]) => action === 'approve'));
    });

    it('warns about a missing team and carries on with the other owners', async () => {
        const actions = await simulate({ files: ['src/platform.js'], missingTeams: ['@example-org/platform-b'] });
        assert.equal(actions[0][0], 'warning');
        assert.deepEqual(actions.slice(1), [['request', ['a-two']]]);
    });
});
