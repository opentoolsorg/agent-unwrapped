import test from 'node:test';
import assert from 'node:assert/strict';
import { demoStory } from '@agent-unwrapped/core';
import { render } from '../lib/render.mjs';
import { normalizeCcusage } from '../lib/normalize.mjs';
import { prepareProjectsSection, projectsSlideInner } from '../packages/story/src/projects.mjs';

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
  assert.ok(html.includes('Save image'));
  assert.ok(html.includes('id="sharebar"'));
  assert.ok(html.includes('data-share="linkedin"'));
  assert.ok(html.includes('ending-replay'));
  assert.ok(html.includes('initEndingUi') || html.includes('initShareBar'));
  assert.ok(html.includes('prefers-reduced-motion'));
  assert.ok(html.includes('theme-bar'));
  assert.ok(html.includes('--primary: #3074fe') || html.includes('--primary:#3074fe'));
  assert.ok(html.includes('compact(s.totals.tokens)'));
  assert.ok(html.includes('measureText(next).width'));
  assert.ok(html.includes("Link copied") || html.includes('copied!'));
});

test('render includes the projects section from demo fixture', () => {
  const html = render(demoStory({ now: '2026-05-01T00:00:00Z' }));
  assert.ok(html.includes('where your work went'));
  assert.ok(html.includes('prepareProjectsSection'));
  assert.ok(html.includes('agent-unwrapped'));
  assert.ok(html.includes('edits'));
  assert.ok(!html.includes('/Users/'));
});

test('render projects section uses anonymous labels when story is private', () => {
  const html = render(demoStory({ now: '2026-05-01T00:00:00Z', privateMode: true }));
  assert.ok(html.includes('project A'));
  assert.ok(!html.includes('>aicmohq<') && !html.includes('1. aicmohq'));
});

test('projects slide shows more-projects line when projectCount exceeds top list', () => {
  const story = demoStory({ now: '2026-05-01T00:00:00Z' });
  story.claudeExtras.projectCount = 10;
  story.claudeExtras.projects = [
    { name: 'one', edits: 50 },
    { name: 'two', edits: 40 },
    { name: 'three', edits: 30 },
  ];
  const data = prepareProjectsSection(story);
  const inner = projectsSlideInner(data, {
    esc: String,
    whole: String,
    compact: String,
    meter: (rows) => rows.map((row) => row.value).join(),
  });
  assert.ok(inner.includes('+ 7 more projects'));
  assert.ok(inner.includes('10 projects'));
  assert.ok(inner.includes('50 edits'));
});

test('render inlines projects helpers for the story player', () => {
  const html = render(demoStory({ now: '2026-05-01T00:00:00Z' }));
  assert.ok(html.includes('function prepareProjectsSection'));
  assert.ok(html.includes('function projectsSlideInner'));
  assert.ok(html.includes('function createSoundtrack'));
  assert.ok(!html.includes('/*__STORY_HELPERS__*/'));
});
