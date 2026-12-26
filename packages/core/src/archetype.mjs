/**
 * Developer archetypes derived from Wrapped usage signals.
 * Classification order matches packages/story/template/story.html.
 */

/** @typedef {{ id: string, name: string, line: string, signal: string }} ArchetypeDefinition */

/** @type {ArchetypeDefinition[]} */
export const ARCHETYPES = [
  {
    id: 'orchestrator',
    name: 'The Orchestrator',
    line: 'You did not use one agent. You conducted the whole ensemble.',
    signal: 'Ran 3+ agents in parallel at peak',
  },
  {
    id: 'polyglot',
    name: 'The Polyglot',
    line: 'Claude, Codex, OpenCode and friends. You pick the right brain for the job.',
    signal: '4 or more coding agents in the lineup',
  },
  {
    id: 'night-shift',
    name: 'The Night Shift',
    line: 'Your best shipping hours start when everyone else logs off.',
    signal: '30%+ of prompts land between 10pm and 5am',
  },
  {
    id: 'context-hoarder',
    name: 'The Context Hoarder',
    line: 'Your agents remembered everything. Cache reads did the heavy lifting.',
    signal: 'Cache read share above 70%',
  },
  {
    id: 'spec-writer',
    name: 'The Spec Writer',
    line: 'You do not prompt. You write tiny product requirements documents.',
    signal: 'Average prompt length above 80 words',
  },
  {
    id: 'builder',
    name: 'The Builder',
    line: 'Heads down, agents on, diffs out.',
    signal: 'Default when no other archetype signal fires',
  },
];

const BY_ID = new Map(ARCHETYPES.map((a) => [a.id, a]));

/**
 * @param {string} id
 * @returns {ArchetypeDefinition}
 */
export function getArchetypeById(id) {
  const match = BY_ID.get(id);
  if (!match) throw new Error(`Unknown archetype id: ${id}`);
  return { ...match };
}

/**
 * @param {string} name
 * @returns {string}
 */
export function archetypeSlugFromName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * @param {import('@agent-unwrapped/shared').WrappedModel | Record<string, unknown>} story
 * @returns {ArchetypeDefinition & { slug: string }}
 */
export function classifyArchetype(story) {
  const e = story.claudeExtras || {};
  const agents = story.agents?.length || 0;
  const hourCounts = Array.isArray(e.hourCounts) ? e.hourCounts : [];
  const night = hourCounts
    .slice(22)
    .concat(hourCounts.slice(0, 5))
    .reduce((a, b) => a + (Number(b) || 0), 0);
  const prompts = Number(e.prompts) || 0;
  const cacheShare = story.highlights?.cacheShare ?? 0;

  let id = 'builder';
  if ((e.peakParallel || 0) >= 3) id = 'orchestrator';
  else if (agents >= 4) id = 'polyglot';
  else if (night > prompts * 0.3 && prompts > 10) id = 'night-shift';
  else if (cacheShare > 0.7) id = 'context-hoarder';
  else if ((e.avgPromptWords || 0) > 80) id = 'spec-writer';

  const archetype = getArchetypeById(id);
  return { ...archetype, slug: archetypeSlugFromName(archetype.name) };
}

const DEFAULT_SITE = 'https://agent-wrapped.princepal.dev';

/**
 * @param {string} archetypeId
 * @param {{ base?: string }} [options]
 */
export function archetypeBadgeImageUrl(archetypeId, { base = DEFAULT_SITE } = {}) {
  return `${base.replace(/\/$/, '')}/badge/${encodeURIComponent(archetypeId)}.svg`;
}

/**
 * Markdown for a GitHub README badge linking to a Wrapped or archetype anchor.
 *
 * @param {ArchetypeDefinition | { id: string, name: string }} archetype
 * @param {{ wrappedUrl?: string, base?: string }} [options]
 */
export function archetypeReadmeBadgeMarkdown(archetype, { wrappedUrl, base = DEFAULT_SITE } = {}) {
  const site = base.replace(/\/$/, '');
  const href = wrappedUrl || `${site}/archetypes#${archetype.id}`;
  const img = archetypeBadgeImageUrl(archetype.id, { base: site });
  return `[![Agent Wrapped: ${archetype.name}](${img})](${href})`;
}

/**
 * Synthetic community distribution for fixtures and the /archetypes page until live gallery data exists.
 */
export function fixtureArchetypeStats() {
  return [
    { id: 'builder', share: 0.34, count: 340 },
    { id: 'orchestrator', share: 0.19, count: 190 },
    { id: 'polyglot', share: 0.14, count: 140 },
    { id: 'night-shift', share: 0.12, count: 120 },
    { id: 'context-hoarder', share: 0.11, count: 110 },
    { id: 'spec-writer', share: 0.1, count: 100 },
  ].map((row) => ({
    ...row,
    ...getArchetypeById(row.id),
    slug: archetypeSlugFromName(getArchetypeById(row.id).name),
  }));
}