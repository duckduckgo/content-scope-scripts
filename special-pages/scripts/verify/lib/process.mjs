import { spawn } from 'node:child_process';

/**
 * @typedef {object} RunResult
 * @property {number} code
 * @property {string} stdout
 * @property {string} stderr
 */

/**
 * Runs a program without a shell, so it works the same on Windows, macOS and Linux. Run Node
 * scripts with `process.execPath`, not npm. With `inherit`, output is shown and not collected.
 *
 * @param {string} command
 * @param {string[]} args
 * @param {{ cwd?: string, env?: NodeJS.ProcessEnv, inherit?: boolean }} [opts]
 * @returns {Promise<RunResult>}
 */
export function run(command, args, opts = {}) {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, {
            cwd: opts.cwd,
            env: opts.env ?? process.env,
            shell: false,
            windowsHide: true,
            stdio: opts.inherit ? 'inherit' : 'pipe',
        });
        let stdout = '';
        let stderr = '';
        child.stdout?.on('data', (chunk) => (stdout += chunk));
        child.stderr?.on('data', (chunk) => (stderr += chunk));
        child.on('error', reject);
        child.on('close', (code) => resolve({ code: code ?? 1, stdout, stderr }));
    });
}

/**
 * @param {string[]} args
 * @param {string} cwd
 * @returns {Promise<string>} trimmed stdout
 */
export async function git(args, cwd) {
    const result = await run('git', args, { cwd });
    if (result.code !== 0) {
        throw new Error(`git ${args.join(' ')} failed (${result.code}): ${result.stderr.trim()}`);
    }
    return result.stdout.trim();
}
