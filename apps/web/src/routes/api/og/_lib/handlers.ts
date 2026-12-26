import { getFixtureMeta, loadFixtureStory } from './fixtures';
import { renderWrappedOgImage } from './render';
import type { OgLayout, WrappedStory } from './types';

export type OgStorySource = {
  story: WrappedStory;
  meta?: { title?: string; handle?: string; description?: string };
};

export function leaderboardEntryToStory(entry: {
  name: string;
  tokens: number;
  cost: number;
  sessions: number;
  activeDays: number;
  agents: Array<{ id: string; tokens: number }>;
  archetype: string;
  updatedAt: number;
}): WrappedStory {
  const top = [...entry.agents].sort((a, b) => b.tokens - a.tokens)[0];
  return {
    generatedAt: entry.updatedAt,
    totals: {
      tokens: entry.tokens,
      cost: entry.cost,
      activeDays: entry.activeDays,
      sessions: entry.sessions,
    },
    agents: entry.agents.map((a) => ({ id: a.id, tokens: a.tokens })),
    highlights: { topAgent: top ? { id: top.id } : undefined },
    displayName: entry.name,
    archetype: entry.archetype,
    claudeExtras: null,
  };
}

export function resolveOgStory(id: string): OgStorySource | null {
  const fixtureStory = loadFixtureStory(id);
  if (fixtureStory) {
    return { story: fixtureStory, meta: getFixtureMeta(id) };
  }
  return null;
}

export async function resolveOgStoryWithDb(id: string, db: unknown): Promise<OgStorySource | null> {
  const local = resolveOgStory(id);
  if (local) return local;
  if (!db) return null;
  const { getEntry } = await import('../../../../server/leaderboard/store.mjs');
  const entry = await getEntry(db, id);
  if (!entry) return null;
  return {
    story: leaderboardEntryToStory(entry),
    meta: { title: entry.name, description: entry.archetype },
  };
}

export async function handleFixtureOg(
  fixtureId: string,
  layout: OgLayout,
  options: { download?: boolean; db?: unknown } = {},
): Promise<Response> {
  const resolved = options.db
    ? await resolveOgStoryWithDb(fixtureId, options.db)
    : resolveOgStory(fixtureId);
  if (!resolved) {
    return new Response('Wrapped not found', { status: 404 });
  }
  const response = await renderWrappedOgImage(resolved.story, layout);
  if (options.download) {
    const headers = new Headers(response.headers);
    headers.set('Content-Disposition', `attachment; filename="agent-wrapped-${fixtureId}-card.png"`);
    return new Response(response.body, { status: response.status, headers });
  }
  return response;
}