import test from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../lib/render.mjs';
import { normalizeCcusage } from '../lib/normalize.mjs';

const report = {
  daily: [{ period: '2026-04-21', totalTokens: 1000, totalCost: 1, inputTokens: 500, outputTokens: 500, cacheCreationTokens: 0, cacheReadTokens: 0, agents: [{ agent: 'claude', totalTokens: 1000, totalCost: 1, inputTokens: 500, outputTokens: 500, cacheCreationTokens: 0, cacheReadTokens: 0, modelBreakdowns: [] }] }],
  monthly: [{ period: '2026-04', totalTokens: 1000, totalCost: 1 }],
  session: [],
  totals: { totalTokens: 1000, totalCost: 1, inputTokens: 500, outputTokens: 500, cacheCreationTokens: 0, cacheReadTokens: 0 },
};

test('render embeds escaped JSON in a self-contained story', () => {
  const story = normalizeCcusage(report, { now: '2026-05-01T00:00:00Z' });
  story.highlights.topAgent.id = 'claude<script>alert(1)</script>';
  const html = render(story);
  assert.ok(html.includes('<!doctype html>'));
  assert.ok(html.includes('/*__STORY__*/') === false);
  assert.ok(!html.includes('claude<script>alert'));
  assert.ok(html.includes('claude\\u003cscript>'));
  assert.ok(html.includes('agent-unwrapped'));
});

test('render includes player controls and share canvas', () => {
  const html = render(normalizeCcusage(report));
  assert.ok(html.includes('canvas id="card"'));
  assert.ok(html.includes('save image'));
  assert.ok(html.includes('copy caption'));
  assert.ok(html.includes('prefers-reduced-motion'));
  assert.ok(html.includes('compact(s.totals.tokens)'));
  assert.ok(html.includes('measureText(next).width'));
  assert.ok(html.includes("btn.textContent='copied!'"));
});
