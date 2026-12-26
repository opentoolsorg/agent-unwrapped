import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveCollectionWindows,
  windowForMonth,
  windowForYear,
  periodMetaFromWindows,
  attachCompareTotals,
} from '@agent-unwrapped/core/periods';
import { parseArgs } from '../lib/cli.mjs';
import { buildStory } from '../lib/cli.mjs';

const NOW = new Date('2026-04-21T15:00:00Z');

test('windowForMonth caps at today for the current month', () => {
  const w = windowForMonth('2026-04', NOW);
  assert.equal(w.since, '2026-04-01');
  assert.equal(w.until, '2026-04-21');
});

test('windowForYear caps at today for the current year', () => {
  const w = windowForYear('2026', NOW);
  assert.equal(w.since, '2026-01-01');
  assert.equal(w.until, '2026-04-21');
});

test('resolveCollectionWindows adds a previous month when --compare is set', () => {
  const windows = resolveCollectionWindows({ monthly: '2026-04', compare: true, now: NOW });
  assert.equal(windows.kind, 'monthly');
  assert.equal(windows.compare.label, '2026-03');
  assert.equal(windows.compare.since, '2026-03-01');
  assert.equal(windows.compare.until, '2026-03-31');
});

test('compare without a bounded window is rejected', () => {
  assert.throws(() => resolveCollectionWindows({ compare: true, now: NOW }), /--compare requires/);
});

test('parseArgs accepts monthly, yearly, and compare flags', () => {
  const opts = parseArgs(['--monthly', '2025-11', '--compare']);
  assert.equal(opts.monthly, '2025-11');
  assert.equal(opts.compare, true);
  assert.equal(parseArgs(['--yearly', '2024']).yearly, '2024');
  assert.throws(() => parseArgs(['--monthly', '--yearly']), /only one of/);
});

test('buildStory passes since/until to ccusage and attaches compare totals', async () => {
  const calls = [];
  const story = await buildStory(
    { monthly: '2026-04', compare: true, private: false, now: NOW },
    {
      collectCcusage: async (options) => {
        calls.push(options);
        return {};
      },
      normalizeCcusage: () => ({
        totals: { tokens: calls.length * 100, cost: 1, sessions: 2, activeDays: 3 },
        agents: [],
        models: [],
        daily: [],
        monthly: [],
        highlights: {},
      }),
      readClaudeExtras: async () => null,
    },
  );
  assert.equal(calls.length, 2);
  assert.equal(calls[0].since, '2026-04-01');
  assert.equal(calls[0].until, '2026-04-21');
  assert.equal(calls[1].since, '2026-03-01');
  assert.equal(story.period.kind, 'monthly');
  assert.equal(story.period.compare.totals.tokens, 200);
});

test('period metadata validates against the shared schema', async () => {
  const windows = resolveCollectionWindows({ yearly: '2025', compare: true, now: NOW });
  const meta = attachCompareTotals(periodMetaFromWindows(windows), {
    totals: { tokens: 9, cost: 0.1, sessions: 1, activeDays: 1 },
  });
  const { validateWrappedModel } = await import('@agent-unwrapped/shared');
  validateWrappedModel({
    version: 1,
    generatedAt: NOW.getTime(),
    private: false,
    range: { first: null, last: null, days: 0 },
    totals: {
      tokens: 0,
      inputTokens: 0,
      outputTokens: 0,
      cacheCreationTokens: 0,
      cacheReadTokens: 0,
      cost: 0,
      sessions: 0,
      activeDays: 0,
    },
    agents: [],
    models: [],
    daily: [],
    monthly: [],
    highlights: {
      peakDay: null,
      peakMonth: null,
      topAgent: null,
      topModel: null,
      cacheShare: 0,
    },
    claudeExtras: null,
    hourly: null,
    conversation: null,
    period: meta,
  });
});