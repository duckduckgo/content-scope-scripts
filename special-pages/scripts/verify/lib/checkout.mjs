import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { lstat, readdir, readFile, rmdir, symlink, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { git, run } from './process.mjs';

/** Root of the checkout this CLI runs from */
export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');

/** Base checkouts that `--base` builds, one per commit */
const worktreesDir = join(repoRoot, 'build', '.verify-special-page', 'worktrees');

/**
 * Where a special-pages build of a checkout puts the integration pages.
 * @param {string} checkoutRoot
 */
export function integrationPagesDir(checkoutRoot) {
    return join(checkoutRoot, 'build', 'integration', 'pages');
}

/**
 * The Node scripts special-pages' `prebuild` and `build` run, in order. Anything other than
 * `node <script>` is refused, so a new kind of build step fails here instead of being skipped.
 * @param {Record<string, string>} scripts - package.json scripts
 * @returns {string[]}
 */
export function buildSteps(scripts) {
    return [scripts.prebuild, scripts.build]
        .filter(Boolean)
        .flatMap((command) => command.split('&&'))
        .map((part) => {
            const match = /^node (\S+\.m?js)$/.exec(part.trim());
            if (!match) throw new Error(`special-pages build step "${part.trim()}" is not "node <script>"; teach buildSteps to run it`);
            return match[1];
        });
}

/**
 * Runs special-pages' `npm run build` steps with Node directly: no shell or npm shim.
 * @param {string} checkoutRoot
 * @returns {Promise<{ ms: number }>}
 */
export async function buildSpecialPages(checkoutRoot) {
    const cwd = join(checkoutRoot, 'special-pages');
    const started = Date.now();
    const fingerprint = await treeFingerprint(checkoutRoot);
    const { scripts } = JSON.parse(await readFile(join(cwd, 'package.json'), 'utf8'));
    for (const script of buildSteps(scripts)) {
        const result = await run(process.execPath, [script], { cwd });
        if (result.code !== 0) {
            throw new Error(`special-pages build step ${script} failed in ${cwd}:\n${result.stderr || result.stdout}`);
        }
    }
    await writeFile(stampFile(checkoutRoot), JSON.stringify({ fingerprint, builtAt: new Date().toISOString() }) + '\n');
    return { ms: Date.now() - started };
}

/** @param {string} checkoutRoot */
function stampFile(checkoutRoot) {
    return join(checkoutRoot, 'build', '.verify-special-page-stamp.json');
}

/**
 * Identifies the working tree a build is made from: the commit, uncommitted changes, and
 * untracked files inside the workspaces (so an editor's own folders do not count).
 * @param {string} checkoutRoot
 */
export async function treeFingerprint(checkoutRoot) {
    const hash = createHash('sha256');
    hash.update(await git(['rev-parse', 'HEAD'], checkoutRoot));
    hash.update((await run('git', ['diff', 'HEAD', '--binary'], { cwd: checkoutRoot })).stdout);
    const { workspaces = [] } = JSON.parse(await readFile(join(checkoutRoot, 'package.json'), 'utf8'));
    const untracked = await git(['ls-files', '--others', '--exclude-standard', '-z', '--', ...workspaces], checkoutRoot);
    for (const file of untracked.split('\0').filter(Boolean).sort()) {
        hash.update(`\0${file}\0`);
        hash.update(await readFile(join(checkoutRoot, file)).catch(() => 'unreadable'));
    }
    return hash.digest('hex');
}

/**
 * Refuses a build that this tool did not make from the current working tree.
 * @param {string} checkoutRoot
 */
export async function assertFreshBuild(checkoutRoot) {
    const stamp = await readFile(stampFile(checkoutRoot), 'utf8').then(JSON.parse, () => null);
    if (!stamp) throw new Error('No build made by this tool yet. Drop --no-build (a build takes about 5s).');
    if (stamp.fingerprint !== (await treeFingerprint(checkoutRoot))) {
        throw new Error(`The build (${stamp.builtAt}) is from a different working tree. Drop --no-build to rebuild (about 5s).`);
    }
}

/**
 * Builds `ref` in a cached worktree under build/, where it finds the checkout's dependencies by
 * walking up. Not under node_modules: esbuild ignores tsconfig.json there, breaking JSX.
 * @param {string} ref
 * @returns {Promise<{ sha: string, root: string, rebuilt: boolean, lockfileDiffers: boolean }>}
 */
export async function prepareBase(ref) {
    const sha = await git(['rev-parse', '--verify', `${ref}^{commit}`], repoRoot);
    const root = join(worktreesDir, sha.slice(0, 12));
    if (!existsSync(root)) await git(['worktree', 'add', '--detach', root, sha], repoRoot);
    await linkWorkspaceDependencies(root);
    const marker = join(root, 'build', '.verify-special-page-built');
    const rebuilt = !existsSync(marker);
    if (rebuilt) {
        await buildSpecialPages(root);
        await writeFile(marker, sha);
    }
    const lockDiff = await run('git', ['diff', '--quiet', sha, '--', 'package-lock.json'], { cwd: repoRoot });
    return { sha, root, rebuilt, lockfileDiffers: lockDiff.code !== 0 };
}

/**
 * Links each workspace's own node_modules into the worktree. 'junction' needs no admin rights on
 * Windows and is ignored elsewhere.
 * @param {string} worktreeRoot
 */
async function linkWorkspaceDependencies(worktreeRoot) {
    const { workspaces = [] } = JSON.parse(await readFile(join(repoRoot, 'package.json'), 'utf8'));
    for (const workspace of workspaces) {
        const source = join(repoRoot, workspace, 'node_modules');
        const link = join(worktreeRoot, workspace, 'node_modules');
        if (existsSync(source) && existsSync(join(worktreeRoot, workspace)) && !existsSync(link)) {
            await symlink(source, link, 'junction');
        }
    }
}

/**
 * Removes the base checkouts `--base` made. Their dependency links go first, as links: deleting
 * through a Windows junction would delete the real node_modules.
 * @returns {Promise<{ removed: string[], skipped: string[] }>}
 */
export async function cleanBases() {
    const registered = (await git(['worktree', 'list', '--porcelain'], repoRoot))
        .split('\n')
        .filter((line) => line.startsWith('worktree '))
        .map((line) => resolve(line.slice('worktree '.length)));
    const names = existsSync(worktreesDir) ? await readdir(worktreesDir) : [];
    const { workspaces = [] } = JSON.parse(await readFile(join(repoRoot, 'package.json'), 'utf8'));
    const removed = [];
    const skipped = [];
    for (const name of names) {
        const root = join(worktreesDir, name);
        if (!registered.includes(resolve(root))) {
            skipped.push(`${root} (not a git worktree; remove it by hand)`);
            continue;
        }
        for (const workspace of workspaces) {
            const link = join(root, workspace, 'node_modules');
            const info = await lstat(link).catch(() => null);
            if (info?.isSymbolicLink()) await unlink(link);
        }
        await git(['worktree', 'remove', '--force', root], repoRoot);
        removed.push(root);
    }
    if (existsSync(worktreesDir) && (await readdir(worktreesDir)).length === 0) await rmdir(worktreesDir);
    return { removed, skipped };
}
