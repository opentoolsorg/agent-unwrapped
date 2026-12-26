import { WRAPPED_VERSION, validateWrappedModel } from '@agent-unwrapped/shared';
import { demoStory } from './demo.mjs';

/** @typedef {'intro' | 'roster' | 'totals' | 'agents' | 'models' | 'members-ranking' | 'highlights' | 'share-card' | 'cta'} TeamWrappedSectionId */

/** Design-phase contract version; bumps independently of {@link WRAPPED_VERSION}. */
export const TEAM_WRAPPED_VERSION = 1;

export const TEAM_WRAPPED_SCAFFOLD_NOTE =
  'Design scaffold only — story renderer, CLI flags, and publishing flows are not wired yet.';

/**
 * Ordered sections for the Team Wrapped interactive story and future video storyboard.
 * @type {ReadonlyArray<{ id: TeamWrappedSectionId, title: string, description: string }>}
 */
export const TEAM_WRAPPED_SECTIONS = Object.freeze([
  { id: 'intro', title: 'Team, unwrapped', description: 'Brand reveal and team name; never show raw filesystem paths.' },
  { id: 'roster', title: 'Who shipped', description: 'Member count and optional display names or handles (opt-in only).' },
  { id: 'totals', title: 'Together', description: 'Combined tokens, cost, sessions, and active engineering days.' },
  { id: 'agents', title: 'Your stack', description: 'Aggregated agent share across all members (multi-agent is the differentiator).' },
  { id: 'models', title: 'Favorite models', description: 'Team-wide model ranking with agent attribution.' },
  { id: 'members-ranking', title: 'MVPs', description: 'Top contributors by tokens with fair-share bars; hide members below visibility threshold.' },
  { id: 'highlights', title: 'Team highlights', description: 'Peak day, top agent, top model, optional busiest hour when hourly data exists.' },
  { id: 'share-card', title: 'Share card', description: 'Headline stat + team slug for README badges (Phase 5 follow-up).' },
  { id: 'cta', title: 'Make yours', description: 'Link to CLI install and docs; invite teammates to run their own Wrapped locally.' },
]);

/**
 * @typedef {Object} TeamWrappedMemberInput
 * @property {string} id — Opaque id (UUID or slug); not an email by default.
 * @property {import('@agent-unwrapped/shared').WrappedModel} wrapped — Validated individual Wrapped model.
 * @property {string} [displayName]
 * @property {string} [handle]
 * @property {string} [archetype]
 */

/**
 * @typedef {Object} TeamWrappedModel
 * @property {number} version — {@link TEAM_WRAPPED_VERSION}
 * @property {true} scaffold
 * @property {string} note
 * @property {number} generatedAt
 * @property {{ id: string, name: string, slug?: string, memberCount: number }} team
 * @property {{ first: number | null, last: number | null, days: number }} range
 * @property {{ tokens: number, cost: number, sessions: number, activeDays: number, membersIncluded: number }} totals
 * @property {Array<{ id: string, displayName?: string, handle?: string, archetype?: string, tokens: number, cost: number, sessions: number, share: number, agents: Array<{ id: string, tokens: number, share: number }> }>} members
 * @property {Array<{ id: string, tokens: number, cost: number, sessions: number, share: number }>} agents
 * @property {Array<{ name: string, tokens: number, cost: number, agents: string[] }>} models
 * @property {unknown} highlights
 * @property {typeof TEAM_WRAPPED_SECTIONS} sections
 */

function n(value) {
  return Number.isFinite(value) ? value : 0;
}

function round(value, digits = 2) {
  const scale = 10 ** digits;
  return Math.round(n(value) * scale) / scale;
}

function unionRange(wrappedList) {
  let first = null;
  let last = null;
  for (const w of wrappedList) {
    const f = w.range?.first;
    const l = w.range?.last;
    if (Number.isFinite(f)) first = first == null ? f : Math.min(first, f);
    if (Number.isFinite(l)) last = last == null ? l : Math.max(last, l);
  }
  const days =
    first != null && last != null ? Math.max(1, Math.round((last - first) / (24 * 60 * 60 * 1000)) + 1) : 0;
  return { first, last, days };
}

/**
 * Merge validated member Wrapped models into a Team Wrapped design model.
 * Deterministic; no LLM usage.
 *
 * @param {{ team: { id: string, name: string, slug?: string }, members: TeamWrappedMemberInput[], now?: number }} params
 * @returns {TeamWrappedModel}
 */
export function aggregateTeamWrapped({ team, members, now = Date.now() }) {
  if (!team?.id || !team?.name) throw new Error('team.id and team.name are required');
  if (!Array.isArray(members) || members.length === 0) throw new Error('At least one member wrapped model is required');

  const validated = members.map((m, index) => {
    if (!m?.id) throw new Error(`members[${index}].id is required`);
    validateWrappedModel(m.wrapped);
    return m;
  });

  const wrappedList = validated.map((m) => m.wrapped);
  const range = unionRange(wrappedList);

  const totals = wrappedList.reduce(
    (acc, w) => ({
      tokens: acc.tokens + n(w.totals.tokens),
      cost: acc.cost + n(w.totals.cost),
      sessions: acc.sessions + n(w.totals.sessions),
      activeDays: acc.activeDays + n(w.totals.activeDays),
    }),
    { tokens: 0, cost: 0, sessions: 0, activeDays: 0 },
  );
  totals.cost = round(totals.cost);
  totals.membersIncluded = validated.length;

  const agentMap = new Map();
  const modelMap = new Map();

  for (const w of wrappedList) {
    for (const row of w.agents || []) {
      const cur = agentMap.get(row.id) || { id: row.id, tokens: 0, cost: 0, sessions: 0 };
      cur.tokens += n(row.tokens);
      cur.cost += n(row.cost);
      cur.sessions += n(row.sessions ?? 0);
      agentMap.set(row.id, cur);
    }
    for (const row of w.models || []) {
      const cur = modelMap.get(row.name) || { name: row.name, tokens: 0, cost: 0, agents: new Set() };
      cur.tokens += n(row.tokens);
      cur.cost += n(row.cost);
      for (const a of row.agents || []) cur.agents.add(a);
      modelMap.set(row.name, cur);
    }
  }

  const teamTokens = totals.tokens || 1;
  const agents = [...agentMap.values()]
    .map((a) => ({ ...a, cost: round(a.cost), share: a.tokens / teamTokens }))
    .sort((a, b) => b.tokens - a.tokens);

  const models = [...modelMap.values()]
    .map((m) => ({
      name: m.name,
      tokens: m.tokens,
      cost: round(m.cost),
      agents: [...m.agents].sort(),
    }))
    .sort((a, b) => b.tokens - a.tokens);

  const memberRows = validated
    .map((m) => {
      const t = m.wrapped.totals;
      const tokens = n(t.tokens);
      const memberAgents = (m.wrapped.agents || []).map((a) => ({
        id: a.id,
        tokens: n(a.tokens),
        share: tokens ? n(a.tokens) / tokens : 0,
      }));
      return {
        id: m.id,
        displayName: m.displayName,
        handle: m.handle,
        archetype: m.archetype,
        tokens,
        cost: round(t.cost),
        sessions: n(t.sessions),
        share: tokens / teamTokens,
        agents: memberAgents.sort((a, b) => b.tokens - a.tokens),
      };
    })
    .sort((a, b) => b.tokens - a.tokens);

  const topMember = memberRows[0] ?? null;
  const topAgent = agents[0] ?? null;
  const topModel = models[0] ?? null;

  let peakDay = null;
  const dayMap = new Map();
  for (const w of wrappedList) {
    for (const row of w.daily || []) {
      const cur = dayMap.get(row.date) || { date: row.date, tokens: 0, cost: 0 };
      cur.tokens += n(row.tokens);
      cur.cost += n(row.cost);
      dayMap.set(row.date, cur);
    }
  }
  for (const d of dayMap.values()) {
    if (!peakDay || d.tokens > peakDay.tokens) peakDay = { ...d, cost: round(d.cost) };
  }

  return {
    version: TEAM_WRAPPED_VERSION,
    scaffold: true,
    note: TEAM_WRAPPED_SCAFFOLD_NOTE,
    generatedAt: now,
    team: {
      id: team.id,
      name: team.name,
      slug: team.slug,
      memberCount: validated.length,
    },
    range,
    totals,
    members: memberRows,
    agents,
    models,
    highlights: {
      topMember: topMember ? { id: topMember.id, tokens: topMember.tokens, displayName: topMember.displayName } : null,
      topAgent: topAgent ? { id: topAgent.id, tokens: topAgent.tokens } : null,
      topModel: topModel ? { name: topModel.name, tokens: topModel.tokens } : null,
      peakDay,
    },
    sections: TEAM_WRAPPED_SECTIONS,
  };
}

const DEMO_TEAMMATES = Object.freeze([
  { id: 'alex', displayName: 'Alex', handle: '@alex', archetype: 'The Orchestrator' },
  { id: 'jordan', displayName: 'Jordan', handle: '@jordan', archetype: 'The Refactorer' },
  { id: 'sam', displayName: 'Sam', handle: '@sam', archetype: 'The Debugger' },
]);

/**
 * Deterministic demo team for story and gallery fixtures.
 * @param {{ now?: number, privateMode?: boolean }} [options]
 */
export function demoTeamWrapped({ now = Date.now(), privateMode = false } = {}) {
  const members = DEMO_TEAMMATES.map((meta, i) => ({
    ...meta,
    displayName: privateMode ? `Teammate ${i + 1}` : meta.displayName,
    handle: privateMode ? undefined : meta.handle,
    wrapped: demoStory({ now: now - i * 86_400_000, privateMode }),
  }));

  return aggregateTeamWrapped({
    team: { id: 'demo-squad', name: privateMode ? 'Your team' : 'Demo Squad', slug: 'demo-squad' },
    members,
    now,
  });
}