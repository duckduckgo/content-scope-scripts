// Made-up people and teams for the approvers tests. The org is example-org, so team owners read @example-org/<team>.
export const FIXTURE_CODEOWNERS = `
src/features/ @daxtheduck
src/features/click.js @daxtheduck
src/platform.js @daxtheduck
.github/ @example-org/owners
package.json @daxtheduck
`;

export const FIXTURE_APPROVERS = `
src/features/ @example-org/owners
src/features/click.js @example-org/owners @click-outsider @click-lead
src/platform.js @example-org/owners @example-org/platform-a @example-org/platform-b
package.json @example-org/owners @daxtheduck
`;

// The fixture's .github/REQUIRED_TEAMS. @click-outsider is in none of them.
export const FIXTURE_REQUIRED_TEAMS = ['owners', 'platform-a', 'platform-b'];

export function fixtureMembers() {
    return new Map([
        ['@example-org/owners', ['owner-one', 'owner-two', 'click-lead']],
        ['@example-org/platform-a', ['a-one', 'a-two']],
        ['@example-org/platform-b', ['b-one']],
        ['@click-outsider', ['click-outsider']],
        ['@click-lead', ['click-lead']],
    ]);
}
