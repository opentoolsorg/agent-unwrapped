import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCHETYPES,
  archetypeReadmeBadgeMarkdown,
  classifyArchetype,
  getArchetypeById,
} from '@agent-unwrapped/core/archetype';
import { demoStory } from '@agent-unwrapped/core/demo';

test('ARCHETYPES catalog is stable', () => {
  assert.equal(ARCHETYPES.length, 6);
  assert.deepEqual(ARCHETYPES.map((a) => a.id), [
    'orchestrator',
    'polyglot',
    'night-shift',
    'context-hoarder',
    'spec-writer',
    'builder',
  ]);
});

test('demo story resolves to orchestrator (peakParallel 4)', () => {
  const story = demoStory({ now: 1_800_000_000_000, privateMode: false });
  const arch = classifyArchetype(story);
  assert.equal(arch.id, 'orchestrator');
  assert.equal(arch.name, 'The Orchestrator');
  assert.equal(arch.slug, 'orchestrator');
});

test('README badge markdown uses fixture-style site URLs', () => {
  const arch = getArchetypeById('polyglot');
  const md = archetypeReadmeBadgeMarkdown(arch, {
    wrappedUrl: 'https://agent-wrapped.princepal.dev/w/demo-fixture',
  });
  assert.match(md, /^\[!\[Agent Wrapped: The Polyglot\]/);
  assert.match(md, /agent-wrapped\.princepal\.dev\/badge\/polyglot\.svg/);
  assert.match(md, /\/w\/demo-fixture\)$/);
});