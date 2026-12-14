import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildStory, main, parseArgs } from '../lib/cli.mjs';
import { demoStory } from '../lib/demo.mjs';
import { terminalSummary } from '../lib/terminal.mjs';

test('parseArgs supports the documented CLI surface', () => {
  const opts = parseArgs(['--days', '30', '--dir', '/tmp/a', '--dir', '/tmp/b', '--private', '--export', 'outdir', '--demo', '--out', 'x.html', '--json', '--no-open', '--yes', '--no-video']);
  assert.equal(opts.days, 30);
  assert.deepEqual(opts.dirs, ['/tmp/a', '/tmp/b']);
  assert.equal(opts.private, true);
  assert.equal(opts.export, true);
  assert.equal(opts.exportDir, 'outdir');
  assert.equal(opts.demo, true);
  assert.equal(opts.out, 'x.html');
  assert.equal(opts.json, true);
  assert.equal(opts.noOpen, true);
});

test('demo story is rich, deterministic, and canonical', () => {
  const a = demoStory({ now: 1800000000000 });
  const b = demoStory({ now: 1800000000000 });
  assert.deepEqual(a, b);
  assert.ok(a.totals.tokens > 1_000_000);
  assert.ok(a.agents.length >= 3);
  assert.ok(a.claudeExtras.catchphrase);
});

test('terminal summary includes core numbers', () => {
  const text = terminalSummary(demoStory({ now: 1800000000000 }));
  assert.match(text, /agent-unwrapped/);
  assert.match(text, /tokens/);
  assert.match(text, /active days/);
  assert.match(text, /ok ship it/);
});

test('json mode prints canonical JSON without writing html', async () => {
  const result = await main(['--demo', '--json', '--no-open'], {});
  const parsed = JSON.parse(result.stdout);
  assert.equal(result.exitCode, 0);
  assert.ok(parsed.totals.tokens > 0);
});

test('html mode writes the rendered story', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-cli-'));
  const out = join(dir, 'story.html');
  const result = await main(['--demo', '--out', out, '--no-open'], {});
  assert.equal(result.exitCode, 0);
  assert.equal(result.out, out);
  assert.match(result.stdout, /story:/);
  assert.equal(statSync(out).mode & 0o777, 0o600);
});

test('custom Claude dirs are passed to both ccusage and extras collection', async () => {
  let collectOptions;
  let extrasOptions;
  await buildStory({ dirs: ['/tmp/claude-a', '/tmp/claude-b'], days: 30 }, {
    collectCcusage: async (options) => { collectOptions = options; return {}; },
    normalizeCcusage: () => ({ totals: {}, agents: [], models: [], daily: [], monthly: [], highlights: {} }),
    readClaudeExtras: async (options) => { extrasOptions = options; return null; },
  });
  assert.equal(collectOptions.env.CLAUDE_CONFIG_DIR, '/tmp/claude-a,/tmp/claude-b');
  assert.deepEqual(extrasOptions.roots, ['/tmp/claude-a', '/tmp/claude-b']);
});
