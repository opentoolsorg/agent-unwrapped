import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeCcusage } from '../lib/normalize.mjs';
import { ccusageArgs } from '../lib/ccusage.mjs';
import { startOfDayForDays } from '../lib/dates.mjs';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/ccusage-report.json', import.meta.url)));

test('normalizes unified ccusage rows into the canonical story model', () => {
  const story = normalizeCcusage(fixture, { now: '2026-05-01T00:00:00Z' });
  assert.equal(story.totals.tokens, 3000);
  assert.equal(story.totals.cost, 0.01182);
  assert.equal(story.totals.sessions, 2);
  assert.equal(story.totals.activeDays, 1);
  assert.equal(story.agents[0].id, 'claude');
  assert.equal(story.agents[0].tokens, 2300);
  assert.equal(story.agents[1].id, 'codex');
  assert.equal(story.models.length, 2);
  assert.equal(story.models.find((m) => m.name === 'claude-sonnet-4-20250514').tokens, 2300);
  assert.equal(story.models.find((m) => m.name === 'claude-sonnet-4-20250514').estimated, true);
  assert.equal(story.pricing.models.percentPriced, 1);
  assert.equal(story.highlights.topAgent.id, 'claude');
  assert.equal(story.highlights.cacheShare, 0.3333);
  assert.equal(story.range.days, 1);
});

test('handles an empty ccusage report', () => {
  const story = normalizeCcusage({ daily: [], monthly: [], session: [], totals: {} });
  assert.equal(story.totals.tokens, 0);
  assert.equal(story.agents.length, 0);
  assert.equal(story.highlights.topAgent, null);
});

test('builds privacy-preserving offline ccusage arguments', () => {
  const args = ccusageArgs({ days: 30, now: new Date('2026-05-01T00:00:00Z') });
  assert.ok(args.includes('--json'));
  assert.ok(args.includes('--by-agent'));
  assert.ok(args.includes('--offline'));
  assert.equal(args[args.indexOf('--since') + 1], '2026-04-02');
});

test('day windows stay at local midnight across daylight-saving changes', () => {
  const prevTz = process.env.TZ;
  process.env.TZ = 'America/New_York';
  try {
    const now = new Date('2026-03-10T12:00:00');
    const start = startOfDayForDays(7, now);
    assert.equal(start.getHours(), 0);
    assert.equal(start.getMinutes(), 0);
    assert.equal(start.getDate(), 4);
  } finally {
    if (prevTz === undefined) delete process.env.TZ;
    else process.env.TZ = prevTz;
  }
});
