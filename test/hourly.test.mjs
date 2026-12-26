import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildHourly,
  buildConversationInsights,
  hourLabel,
  mergeClaudeExtras,
  normalizeCcusage,
  nightShareFromHourCounts,
  peakHourFromCounts,
} from '@agent-unwrapped/core';
import { validateWrappedModel } from '@agent-unwrapped/shared';
import { buildClaudeExtras, emptyTotals, ingest } from '@agent-unwrapped/collectors/claude-extras';

const usageFixture = JSON.parse(readFileSync(new URL('../fixtures/ccusage-report.json', import.meta.url)));
const extrasFixture = JSON.parse(readFileSync(new URL('../fixtures/claude-extras-hourly.json', import.meta.url)));

const ts = (s) => `2026-04-21T${s}.000Z`;

test('hour labels and peak hour detection are deterministic', () => {
  assert.equal(hourLabel(0), 'midnight');
  assert.equal(hourLabel(12), 'noon');
  assert.equal(hourLabel(15), '3 PM');
  const counts = [0, 0, 0, 9, 4];
  assert.equal(peakHourFromCounts(counts), 3);
  assert.equal(
    nightShareFromHourCounts([0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 4]),
    1,
  );
});

test('buildHourly and buildConversationInsights read fixture aggregates', () => {
  const hourly = buildHourly(extrasFixture);
  assert.equal(hourly.peakHour, 9);
  assert.equal(hourly.peakHourLabel, '9 AM');
  assert.equal(hourly.promptCount, 42);
  assert.deepEqual(hourly.busiestDay, { day: '2026-04-21', hours: 2.5 });
  assert.equal(hourly.latestNight, 1776810600000);

  const conversation = buildConversationInsights(extrasFixture);
  assert.equal(conversation.prompts, 42);
  assert.equal(conversation.catchphrase.text, 'continue');
  assert.equal(conversation.steerRate, 0.0889);
  assert.equal(conversation.phrases.please, 5);
  assert.ok(conversation.nightRate >= 0 && conversation.nightRate <= 1);
});

test('mergeClaudeExtras attaches hourly and conversation on the wrapped model', () => {
  const base = normalizeCcusage(usageFixture, { now: '2026-05-01T00:00:00Z' });
  assert.equal(base.hourly, null);
  assert.equal(base.conversation, null);

  const story = mergeClaudeExtras(base, extrasFixture);
  assert.ok(story.hourly);
  assert.ok(story.conversation);
  validateWrappedModel(story);
  assert.equal(story.hourly.peakHourLabel, '9 AM');
  assert.equal(story.conversation.prompts, 42);
});

test('collector aggregates include hourly clock fields from synthetic prompts', () => {
  const tot = emptyTotals();
  ingest(tot, { uuid: 'u1', type: 'user', timestamp: ts('09:15:00'), sessionId: 's1', message: { content: 'please fix this thanks' } });
  ingest(tot, { uuid: 'u2', type: 'user', timestamp: ts('09:45:00'), sessionId: 's1', message: { content: 'continue' } });
  ingest(tot, { uuid: 'u3', type: 'user', timestamp: ts('23:45:00'), sessionId: 's1', message: { content: 'why is it broken' } });
  ingest(tot, { uuid: 'u4', type: 'user', timestamp: ts('09:20:00'), sessionId: 's2', message: { content: 'still not working' } });
  ingest(tot, { uuid: 'a1', type: 'assistant', timestamp: ts('09:16:00'), sessionId: 's1', message: { id: 'm1', content: [{ type: 'text', text: 'ok' }] } });
  ingest(tot, { uuid: 'a2', type: 'assistant', timestamp: ts('09:46:00'), sessionId: 's1', message: { id: 'm2', content: [{ type: 'text', text: 'sure' }] } });

  const extras = buildClaudeExtras(tot);
  assert.equal(extras.peakHour, 9);
  assert.equal(extras.hourCounts[9], 3);
  assert.equal(extras.weekdays[new Date(ts('09:15:00')).getDay()], 4);
  assert.equal(extras.phrases.please, 1);
  assert.equal(extras.phrases.thanks, 1);
  assert.equal(extras.phrases.why, 1);
  assert.ok(extras.latestNight);
});