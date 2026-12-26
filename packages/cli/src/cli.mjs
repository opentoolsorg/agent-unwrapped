import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { chmodSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { collectCcusage, readClaudeExtras } from '@agent-unwrapped/collectors';
import {
  normalizeCcusage,
  mergeClaudeExtras,
  demoStory,
  resolveCollectionWindows,
  periodMetaFromWindows,
  attachCompareTotals,
} from '@agent-unwrapped/core';
import { render } from '@agent-unwrapped/story';
import { terminalSummary } from './terminal.mjs';

export function parseArgs(argv) {
  const opts = {
    dirs: [],
    export: false,
    private: false,
    demo: false,
    json: false,
    noOpen: false,
    yes: false,
    help: false,
    noVideo: false,
    compare: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--days') opts.days = Number(argv[++i]);
    else if (a === '--monthly') {
      if (argv[i + 1] && !argv[i + 1].startsWith('-') && /^\d{4}(-\d{2})?$/.test(argv[i + 1])) opts.monthly = argv[++i];
      else opts.monthly = true;
    } else if (a === '--yearly') {
      if (argv[i + 1] && !argv[i + 1].startsWith('-') && /^\d{4}$/.test(argv[i + 1])) opts.yearly = argv[++i];
      else opts.yearly = true;
    } else if (a === '--compare') opts.compare = true;
    else if (a === '--dir') opts.dirs.push(argv[++i]);
    else if (a === '--private') opts.private = true;
    else if (a === '--export') {
      opts.export = true;
      if (argv[i + 1] && !argv[i + 1].startsWith('-')) opts.exportDir = argv[++i];
    } else if (a === '--no-video') opts.noVideo = true;
    else if (a === '--demo') opts.demo = true;
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--json') opts.json = true;
    else if (a === '--no-open') opts.noOpen = true;
    else if (a === '--yes' || a === '-y') opts.yes = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`unknown option: ${a}`);
  }
  if (opts.days != null && (!Number.isFinite(opts.days) || opts.days <= 0)) throw new Error('--days must be a positive number');
  if (opts.monthly && opts.yearly) throw new Error('use only one of --monthly or --yearly');
  return opts;
}

export const HELP = `agent-unwrapped — your AI coding agents, unwrapped

Usage: npx agent-unwrapped [options]

Options:
  --days <n>       only the last n days (default window when no period flag is set)
  --monthly [ym]   calendar month Wrapped (default: current month; ym is YYYY-MM or YYYY)
  --yearly [y]     calendar year Wrapped (default: current year)
  --compare        also load the previous period for side-by-side stats (scaffold)
  --dir <path>     Claude config folder to read (repeatable)
  --private        hide project and file names
  --export [dir]   write a ready-to-post export folder
  --no-video       accepted for compatibility; video export is not in this MVP
  --demo           made-up demo data, no logs needed
  --out <file>     where to write the story (default: agent-unwrapped.html)
  --json           print normalized numbers as JSON
  --no-open        do not open a browser
  --yes, -y        use defaults without prompting
  --help           show this help

Runs locally. Raw prompts, transcripts, code, and repositories are never uploaded.
`;

async function ask(question) {
  const rl = createInterface({ input, output });
  try { return (await rl.question(question)).trim().toLowerCase(); } finally { rl.close(); }
}

function openFile(path) {
  const command = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', path] : [path];
  const child = spawn(command, args, { detached: true, stdio: 'ignore' });
  child.on('error', () => {});
  child.unref();
}

function collectDaysForExtras(windows, opts) {
  if (opts.days != null) return opts.days;
  const sinceMs = Date.parse(`${windows.primary.since}T00:00:00`);
  const untilMs = Date.parse(`${windows.primary.until}T00:00:00`);
  if (!Number.isFinite(sinceMs) || !Number.isFinite(untilMs)) return undefined;
  return Math.max(1, Math.round((untilMs - sinceMs) / (24 * 60 * 60 * 1000)) + 1);
}

export async function buildStory(opts, deps = {}) {
  const dirs = opts.dirs ?? [];
  const windows = resolveCollectionWindows(opts);
  if (opts.demo) {
    const story = demoStory({ privateMode: opts.private });
    story.period = periodMetaFromWindows(windows);
    return story;
  }
  const collect = deps.collectCcusage || collectCcusage;
  const normalize = deps.normalizeCcusage || normalizeCcusage;
  const extrasReader = deps.readClaudeExtras || readClaudeExtras;
  const claudeEnv = dirs.length ? { CLAUDE_CONFIG_DIR: dirs.join(',') } : undefined;
  const collectBase = { offline: true, env: claudeEnv };
  if (windows.primary.since) collectBase.since = windows.primary.since;
  if (windows.primary.until) collectBase.until = windows.primary.until;
  else if (opts.days != null) collectBase.days = opts.days;
  const report = await collect(collectBase);
  const base = normalize(report, { private: opts.private });
  const extrasDays = collectDaysForExtras(windows, opts);
  const extras = await extrasReader({
    roots: dirs.length ? dirs : undefined,
    days: extrasDays,
    private: opts.private,
  });
  let story = mergeClaudeExtras(base, extras);
  let period = periodMetaFromWindows(windows);
  if (windows.compare) {
    const compareReport = await collect({
      offline: true,
      env: claudeEnv,
      since: windows.compare.since,
      until: windows.compare.until,
    });
    const compareStory = normalize(compareReport, { private: opts.private });
    period = attachCompareTotals(period, compareStory);
  }
  return { ...story, period };
}

export async function main(argv = process.argv.slice(2), deps = {}) {
  const opts = parseArgs(argv);
  if (opts.help) return { stdout: HELP, exitCode: 0 };
  const plainNoFlags = argv.length === 0;
  if (plainNoFlags && process.stdin.isTTY && process.stdout.isTTY && !opts.yes) {
    const privacy = await ask('Hide project and file names? [y/N] ');
    if (privacy.startsWith('y')) opts.private = true;
    const exp = await ask('Create a ready-to-post export folder? [y/N] ');
    if (exp.startsWith('y')) opts.export = true;
  }
  const story = await buildStory(opts, deps);
  if (!opts.demo && !story.totals.tokens && !story.claudeExtras) {
    return { stdout: 'No supported agent usage found on this machine. Try: npx agent-unwrapped --demo\n', exitCode: 1 };
  }
  if (opts.json) return { stdout: `${JSON.stringify(story, null, 2)}\n`, exitCode: 0, story };
  const html = (deps.render || render)(story);
  const out = resolve(opts.out || 'agent-unwrapped.html');
  writeFileSync(out, html, { mode: 0o600 });
  chmodSync(out, 0o600);
  let exportMessage = '';
  if (opts.export) {
    try {
      const { exportStory } = await import('./export.mjs');
      const exported = await exportStory(story, html, opts.exportDir || 'agent-unwrapped-export');
      exportMessage = `\n  export: ${exported.dir}`;
    } catch (error) {
      exportMessage = `\n  export skipped: ${error.message}`;
    }
  }
  if (!opts.noOpen && !process.env.CI && !process.env.AGENT_UNWRAPPED_NO_OPEN) openFile(out);
  const stdout = `${(deps.terminalSummary || terminalSummary)(story)}  story: ${out}${exportMessage}\n`;
  return { stdout, exitCode: 0, story, out };
}
