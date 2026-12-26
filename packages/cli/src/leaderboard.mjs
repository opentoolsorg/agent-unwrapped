import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import * as clack from '@clack/prompts';
import { classifyArchetype } from '@agent-unwrapped/core';
import { leaderboardEntrySchema, leaderboardNameSchema } from '@agent-unwrapped/shared';

const DEFAULT_SITE = 'https://agent-wrapped.princepal.dev';
const REQUEST_TIMEOUT_MS = 10_000;

function leaderboardUrl(path = '') {
  const site = (process.env.AGENT_WRAPPED_SITE_URL || DEFAULT_SITE).replace(/\/$/, '');
  return `${site}/api/leaderboard${path}`;
}

function credentialsPath(home) {
  return join(home, '.agent-unwrapped', 'leaderboard.json');
}

function readCredentials(home) {
  try {
    return JSON.parse(readFileSync(credentialsPath(home), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function writeCredentials(home, credentials) {
  const path = credentialsPath(home);
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  // Replace the file in one step, so a failed write never loses the owner token.
  const temporary = `${path}.${process.pid}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(credentials, null, 2)}\n`, { mode: 0o600 });
  renameSync(temporary, path);
}

/** Builds the only data that leaves this machine: a name and usage totals. */
export function storyToLeaderboardEntry(story, name) {
  return leaderboardEntrySchema.parse({
    name,
    tokens: story.totals.tokens,
    cost: story.totals.cost,
    sessions: story.totals.sessions,
    activeDays: story.totals.activeDays,
    days: story.range.days,
    archetype: classifyArchetype(story).name,
    agents: story.agents.map(({ id, tokens }) => ({ id, tokens })),
  });
}

async function request(url, init, fetchFn) {
  const response = await fetchFn(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(body.error || `the server answered ${response.status}`), { status: response.status });
  return body;
}

/** Asks for consent and a public name. Returns null when the person says no. */
export async function askLeaderboard(deps = {}) {
  const prompt = deps.prompts || clack;
  prompt.note(
    'Public: your name, tokens, estimated cost, sessions, active days,\nperiod length, agent names with tokens, and archetype.\nNever sent: prompts, code, project names or file names.',
    'Leaderboard',
  );
  const agreed = await prompt.confirm({ message: 'Add your recap to the public leaderboard?', initialValue: true });
  if (prompt.isCancel(agreed) || !agreed) return null;

  const name = await prompt.text({
    message: 'What name should we show?',
    initialValue: readCredentials(deps.home || homedir())?.name,
    validate: (value) => leaderboardNameSchema.safeParse(value ?? '').error?.issues[0].message,
  });
  return prompt.isCancel(name) ? null : name;
}

/** Sends the entry. Call this only with a name from `askLeaderboard`. */
export async function joinLeaderboard(story, name, deps = {}) {
  const home = deps.home || homedir();
  try {
    const credentials = readCredentials(home) || { id: randomUUID(), ownerToken: randomBytes(32).toString('hex') };
    const entry = storyToLeaderboardEntry(story, name);
    // Save first, so a lost response still leaves a way to update or remove the entry.
    writeCredentials(home, { ...credentials, name: entry.name });
    const { url } = await request(
      leaderboardUrl(),
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: credentials.id, ownerToken: credentials.ownerToken, entry }),
      },
      deps.fetch || fetch,
    );
    return `\n  leaderboard: ${url}\n  remove it: npx agent-unwrapped --leave-leaderboard`;
  } catch (error) {
    return `\n  leaderboard: not saved, ${error.message}`;
  }
}

/** Asks first, unless the setup steps already have an answer, then sends the entry. */
export async function offerLeaderboard(story, deps = {}, answer) {
  const name = answer === undefined ? await askLeaderboard(deps) : answer;
  return name === null ? '\n  leaderboard: not shared' : joinLeaderboard(story, name, deps);
}

export async function leaveLeaderboard(deps = {}) {
  const home = deps.home || homedir();
  const credentials = readCredentials(home);
  if (!credentials) return 'This machine has no leaderboard entry.\n';
  try {
    await request(
      leaderboardUrl(`/${credentials.id}`),
      { method: 'DELETE', headers: { authorization: `Bearer ${credentials.ownerToken}` } },
      deps.fetch || fetch,
    );
  } catch (error) {
    // The entry is already gone, for example when an earlier answer was lost.
    if (error.status !== 404) throw error;
  }
  rmSync(credentialsPath(home));
  return 'Your leaderboard entry is removed.\n';
}
