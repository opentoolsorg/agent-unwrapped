import test from 'node:test';
import assert from 'node:assert/strict';
import { demoStory } from '@agent-unwrapped/core';
import {
  prepareProjectsSection,
  sanitizeProjectName,
} from '../packages/story/src/projects.mjs';

test('sanitizeProjectName never returns absolute paths', () => {
  assert.equal(sanitizeProjectName('/Users/alice/code/agent-unwrapped'), 'agent-unwrapped');
  assert.equal(sanitizeProjectName('C:\\Users\\bob\\dev\\jobclaw'), 'jobclaw');
  assert.equal(sanitizeProjectName('agent-unwrapped'), 'agent-unwrapped');
});

test('prepareProjectsSection uses demo fixture projects and more count', () => {
  const story = demoStory({ now: '2026-05-01T00:00:00Z' });
  const data = prepareProjectsSection(story);
  assert.ok(data);
  assert.equal(data.count, 3);
  assert.equal(data.top[0].name, 'agent-unwrapped');
  assert.equal(data.top.length, 3);
  assert.equal(data.more, 0);
});

test('prepareProjectsSection reports additional projects not shown in top list', () => {
  const story = demoStory({ now: '2026-05-01T00:00:00Z' });
  story.claudeExtras.projectCount = 12;
  story.claudeExtras.projects = [
    { name: 'alpha', edits: 100 },
    { name: 'beta', edits: 80 },
    { name: 'gamma', edits: 60 },
    { name: 'delta', edits: 40 },
    { name: 'epsilon', edits: 20 },
  ];
  const data = prepareProjectsSection(story);
  assert.equal(data.count, 12);
  assert.equal(data.top.length, 5);
  assert.equal(data.more, 7);
});

test('prepareProjectsSection honors private story labels from fixture data', () => {
  const story = demoStory({ now: '2026-05-01T00:00:00Z', privateMode: true });
  const data = prepareProjectsSection(story);
  assert.equal(data.top[0].name, 'project A');
  assert.ok(!data.top.some((p) => p.name === 'agent-unwrapped'));
});