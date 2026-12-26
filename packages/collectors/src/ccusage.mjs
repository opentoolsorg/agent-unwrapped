import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { localISODate, startOfDayForDays } from '@agent-unwrapped/core/dates';

function dateDaysAgo(days, now = new Date()) {
  return localISODate(startOfDayForDays(days, now));
}

export function resolveCcusage() {
  const require = createRequire(import.meta.url);
  try {
    const pkg = require.resolve('ccusage/package.json');
    return {
      command: process.execPath,
      prefixArgs: [join(dirname(pkg), 'src', 'cli.js')],
      source: 'dependency',
    };
  } catch {
    return {
      command: 'npx',
      prefixArgs: ['--yes', 'ccusage@20.1.3'],
      source: 'npx',
    };
  }
}

export function ccusageArgs(options = {}) {
  const args = ['daily', '--sections', 'daily,monthly,session', '--by-agent', '--json'];
  if (options.offline !== false) args.push('--offline');
  if (options.since) args.push('--since', options.since);
  else if (options.days) args.push('--since', dateDaysAgo(options.days, options.now));
  if (options.until) args.push('--until', options.until);
  return args;
}

export function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: { ...process.env, CCUSAGE_TELEMETRY_DISABLED: '1', LOG_LEVEL: '0', ...(options.env || {}) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', (code, signal) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`ccusage exited with ${signal || code}: ${stderr.trim() || stdout.trim()}`));
    });
  });
}

export async function collectCcusage(options = {}) {
  const resolved = options.resolved || resolveCcusage();
  const args = [...resolved.prefixArgs, ...ccusageArgs(options)];
  const run = options.runner || runCommand;
  const result = await run(resolved.command, args, options);
  try {
    return JSON.parse(result.stdout);
  } catch (error) {
    throw new Error(`ccusage did not return valid JSON: ${error.message}`);
  }
}
