import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeCcusage } from '@agent-unwrapped/core';
import { demoStory } from '@agent-unwrapped/core/demo';
import {
  WRAPPED_VERSION,
  validateWrappedModel,
  validatePublishedWrapped,
} from '@agent-unwrapped/shared';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/ccusage-report.json', import.meta.url)));

test('WRAPPED_VERSION matches normalized stories', () => {
  const story = normalizeCcusage(fixture, { now: '2026-05-01T00:00:00Z' });
  assert.equal(story.version, WRAPPED_VERSION);
  validateWrappedModel(story);
});

test('demo story validates and rejects published schema while private', () => {
  const story = demoStory({ now: 1800000000000, privateMode: true });
  validateWrappedModel(story);
  assert.throws(() => validatePublishedWrapped(story));
});

test('demo story can satisfy published schema when not private', () => {
  const story = demoStory({ now: 1800000000000, privateMode: false });
  validatePublishedWrapped({
    version: story.version,
    generatedAt: story.generatedAt,
    range: story.range,
    totals: story.totals,
    agents: story.agents,
    models: story.models,
    highlights: story.highlights,
    private: false,
  });
});