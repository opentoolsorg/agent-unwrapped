import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  priceModelUsage,
  resolveModelPricing,
  buildPricingCoverage,
  normalizeModelName,
} from '@agent-unwrapped/core';
import { normalizeCcusage } from '@agent-unwrapped/core';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/ccusage-report.json', import.meta.url)));

test('resolveModelPricing maps dated Claude Sonnet IDs to embedded rates', () => {
  const resolved = resolveModelPricing('claude-sonnet-4-20250514');
  assert.equal(resolved.key, 'claude-sonnet-4');
  assert.equal(resolved.rates.input, 3e-6);
});

test('priceModelUsage is deterministic for fixture token splits', () => {
  const sonnet = priceModelUsage('claude-sonnet-4-20250514', {
    inputTokens: 1000,
    outputTokens: 300,
    cacheCreationTokens: 100,
    cacheReadTokens: 900,
  });
  assert.equal(sonnet.cost, 0.008145);
  assert.equal(sonnet.priced, true);
  assert.equal(sonnet.estimated, true);

  const codex = priceModelUsage('gpt-5-codex', {
    inputTokens: 500,
    outputTokens: 200,
    cacheCreationTokens: 0,
    cacheReadTokens: 0,
  });
  assert.equal(codex.cost, 0.003675);
  assert.equal(codex.estimated, true);
});

test('buildPricingCoverage reports priced sessions and models for the fixture', () => {
  const story = normalizeCcusage(fixture, { now: '2026-05-01T00:00:00Z' });
  assert.equal(story.pricing.sessions.total, 2);
  assert.equal(story.pricing.sessions.priced, 2);
  assert.equal(story.pricing.sessions.percentPriced, 1);
  assert.equal(story.pricing.models.total, 2);
  assert.equal(story.pricing.models.percentPriced, 1);
  assert.deepEqual(story.pricing.models.unknown, []);
  assert.equal(story.totals.cost, 0.01182);
});

test('unknown models stay out of totals and appear in coverage', () => {
  const report = {
    daily: [],
    monthly: [],
    session: [{
      agent: 'claude',
      period: 's1',
      totalTokens: 100,
      modelBreakdowns: [{ modelName: 'totally-new-model', inputTokens: 100, outputTokens: 0 }],
    }],
    totals: { totalTokens: 100 },
  };
  const coverage = buildPricingCoverage({
    sessionRows: report.session,
    modelNames: ['totally-new-model'],
  });
  assert.equal(coverage.models.percentPriced, 0);
  assert.deepEqual(coverage.unpricedModels, ['totally-new-model']);
  assert.equal(normalizeModelName('[pi] custom-model'), 'custom-model');
});