import { demoStory } from '@agent-unwrapped/core';
import { normalizeCcusage } from '@agent-unwrapped/core';
import ccusageReport from '../../../../../../../fixtures/ccusage-report.json';
import type { WrappedStory } from './types';

export type FixtureMeta = {
  id: string;
  title: string;
  handle?: string;
  description: string;
};

/** Fixture ids shared with gallery `/w/:id` routes (P3-5). */
export const FIXTURE_CATALOG: FixtureMeta[] = [
  {
    id: 'demo',
    title: 'Demo Wrapped',
    handle: '@agentwrapped',
    description: 'Deterministic demo stats for marketing and previews.',
  },
  {
    id: 'ccusage-sample',
    title: 'Sample usage report',
    handle: '@sample-dev',
    description: 'Normalized synthetic ccusage JSON from repo fixtures.',
  },
];

const LOADERS: Record<string, () => WrappedStory> = {
  demo: () => {
    const story = demoStory({ now: Date.UTC(2026, 11, 20, 12, 0, 0), privateMode: false });
    return {
      ...pickOgFields(story),
      displayName: 'Demo developer',
      handle: '@agentwrapped',
    };
  },
  'ccusage-sample': () => {
    const story = normalizeCcusage(ccusageReport, { now: '2026-05-01T00:00:00Z' });
    return {
      ...pickOgFields(story),
      displayName: 'Fixture profile',
      handle: '@sample-dev',
    };
  },
};

function pickOgFields(story: Record<string, unknown>): WrappedStory {
  return {
    generatedAt: story.generatedAt as number,
    totals: story.totals as WrappedStory['totals'],
    agents: story.agents as WrappedStory['agents'],
    highlights: story.highlights as WrappedStory['highlights'],
    claudeExtras: (story.claudeExtras as WrappedStory['claudeExtras']) ?? null,
  };
}

export function listFixtureIds(): string[] {
  return FIXTURE_CATALOG.map((f) => f.id);
}

export function getFixtureMeta(id: string): FixtureMeta | undefined {
  return FIXTURE_CATALOG.find((f) => f.id === id);
}

export function loadFixtureStory(id: string): WrappedStory | null {
  const load = LOADERS[id];
  if (!load) return null;
  return load();
}