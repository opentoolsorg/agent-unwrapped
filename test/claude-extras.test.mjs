import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  buildClaudeExtras,
  catchphrase,
  emptyTotals,
  ingest,
  longestStreak,
  peakOverlap,
  readClaudeExtras,
  stretches,
  unionMs,
} from '../lib/claude-extras.mjs';

const ts = (s) => `2026-04-21T${s}.000Z`;

function user(uuid, text, time, sessionId = 's1', extra = {}) {
  return { uuid, type: 'user', timestamp: ts(time), sessionId, message: { content: text }, ...extra };
}

function assistant(uuid, id, time, content = [], sessionId = 's1', usage = null, extra = {}) {
  return { uuid, type: 'assistant', timestamp: ts(time), sessionId, message: { id, content, ...(usage ? { usage } : {}) }, ...extra };
}

test('deduplicates copied lines and repeated assistant usage', () => {
  const tot = emptyTotals();
  const usage = { input_tokens: 10, output_tokens: 5 };
  const line = assistant('u1', 'm1', '10:00:00', [], 's1', usage);
  ingest(tot, line);
  ingest(tot, line);
  assert.equal(tot.messages.size, 1);
  ingest(tot, user('u2', 'continue', '10:01:00'));
  ingest(tot, user('u2', 'continue', '10:01:00', 's2'));
  assert.equal(tot.prompts.length, 1);
});

test('filters headless, meta, command, tool-result, and subagent prompts', () => {
  const tot = emptyTotals();
  ingest(tot, user('u1', 'real prompt', '10:00:00'));
  ingest(tot, user('u2', 'headless prompt', '10:01:00', 's2', { entrypoint: 'sdk-cli' }));
  ingest(tot, user('u3', '<command-name>/help</command-name>', '10:02:00'));
  ingest(tot, user('u4', 'subagent prompt', '10:03:00', 's3'), { subagent: true });
  ingest(tot, user('u5', 'meta prompt', '10:04:00', 's4', { isMeta: true }));
  assert.deepEqual(tot.prompts.map((p) => p.text), ['real prompt']);
});

test('time helpers split idle gaps, union overlap, and calculate peak overlap', () => {
  const base = Date.parse(ts('10:00:00'));
  const events = [base, base + 60_000, base + 20 * 60_000];
  const parts = stretches(events);
  assert.equal(parts.length, 2);
  assert.equal(unionMs([[base, base + 1000], [base + 500, base + 1500]]), 1500);
  assert.equal(peakOverlap([[base, base + 1000], [base + 500, base + 1500]]).count, 2);
});

test('catchphrase requires repetition and rejects sensitive-looking text', () => {
  const prompts = [
    { text: 'ok ship it' }, { text: 'ok ship it' }, { text: 'ok ship it' },
    { text: 'token abc' }, { text: 'token abc' }, { text: 'token abc' }, { text: 'token abc' },
  ];
  assert.deepEqual(catchphrase(prompts), { text: 'ok ship it', count: 3 });
});

test('streak counts consecutive active days', () => {
  assert.deepEqual(longestStreak(['2026-04-01', '2026-04-02', '2026-04-04']).days, 2);
});

test('builds private extras without project or full file names', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-claude-'));
  mkdirSync(join(dir, 'projects', 'x'), { recursive: true });
  mkdirSync(join(dir, 'workrepo'), { recursive: true });
  writeFileSync(join(dir, 'workrepo', 'package.json'), '{}');
  const editTool = { type: 'tool_use', id: 'tool1', name: 'Write', input: { file_path: join(dir, 'workrepo', 'secret-file.js'), content: 'a\nb' } };
  const rows = [
    user('u1', 'continue', '10:00:00'),
    user('u2', 'continue', '10:01:00'),
    user('u3', 'continue', '10:02:00'),
    assistant('a1', 'm1', '10:03:00', [{ type: 'text', text: 'done now' }, editTool], 's1', { input_tokens: 1, output_tokens: 1 }, { cwd: join(dir, 'workrepo') }),
  ];
  writeFileSync(join(dir, 'projects', 'x', 's.jsonl'), rows.map((r) => JSON.stringify(r)).join('\n'));
  const extras = await readClaudeExtras({ roots: [dir], private: true });
  assert.equal(extras.prompts, 3);
  assert.equal(extras.catchphrase.text, 'continue');
  assert.equal(extras.linesAdded, 2);
  assert.equal(extras.projects[0].name, 'project A');
  assert.equal(extras.topFile.name, 'one file');
});
