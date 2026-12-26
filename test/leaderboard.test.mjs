import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { demoStory } from '@agent-unwrapped/core';
import { leaderboardNameSchema } from '@agent-unwrapped/shared';
import { leaveLeaderboard, main, offerLeaderboard, storyToLeaderboardEntry } from '@agent-unwrapped/cli';
import { handleRemove, handleSubmit } from '../apps/web/src/server/leaderboard/handlers.mjs';
import { getEntry, getLeaderboard } from '../apps/web/src/server/leaderboard/store.mjs';

const story = demoStory({ now: 1800000000000 });
const CANCEL = Symbol('cancel');

/** An in-memory D1 database with the real migration. */
function memoryD1() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../apps/web/migrations/0002_leaderboard_entries.sql', import.meta.url), 'utf8'));
  return {
    sqlite,
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      let values = [];
      return {
        bind(...next) { values = next; return this; },
        async run() { return { meta: { changes: Number(statement.run(...values).changes) } }; },
        async first() { return statement.get(...values) ?? null; },
        async all() { return { results: statement.all(...values) }; },
      };
    },
  };
}

function website({ allow = true } = {}) {
  const env = { DB: memoryD1(), LEADERBOARD_LIMITER: { limit: async () => ({ success: allow }) } };
  const requests = [];
  const fetch = async (url, init) => {
    requests.push({ url, ...init });
    const request = new Request(url, init);
    return init.method === 'DELETE'
      ? handleRemove(request, new URL(url).pathname.split('/').pop(), env)
      : handleSubmit(request, env);
  };
  return { env, requests, fetch };
}

function answers({ agree, name }) {
  return { note() {}, confirm: async () => agree, text: async () => name, isCancel: (value) => value === CANCEL };
}

const tempHome = () => mkdtempSync(join(tmpdir(), 'agent-unwrapped-home-'));

test('a person who agrees is saved once, updated on the next run, and can leave', async () => {
  const site = website();
  const home = tempHome();
  const line = await offerLeaderboard(story, { prompts: answers({ agree: true, name: ' Asha ' }), fetch: site.fetch, home });
  assert.match(line, /\/w\/[0-9a-f-]{36}/);
  assert.equal(statSync(join(home, '.agent-unwrapped/leaderboard.json')).mode & 0o777, 0o600);

  await offerLeaderboard(story, { prompts: answers({ agree: true, name: 'Asha R' }), fetch: site.fetch, home });
  const { entries, totals } = await getLeaderboard(site.env.DB);
  assert.deepEqual(entries.map((entry) => entry.name), ['Asha R']);
  assert.equal(totals.tokens, story.totals.tokens);
  assert.equal('owner_token_hash' in entries[0] || 'ownerToken' in entries[0], false);

  assert.match(await leaveLeaderboard({ fetch: site.fetch, home }), /removed/);
  assert.equal((await getLeaderboard(site.env.DB)).entries.length, 0);
  assert.equal(existsSync(join(home, '.agent-unwrapped/leaderboard.json')), false);
});

test('leaving works when the entry is already gone', async () => {
  const home = tempHome();
  await offerLeaderboard(story, { prompts: answers({ agree: true, name: 'Asha' }), fetch: website().fetch, home });
  assert.match(await leaveLeaderboard({ fetch: website().fetch, home }), /removed/);
  assert.equal(existsSync(join(home, '.agent-unwrapped/leaderboard.json')), false);
});

test('nothing is sent or stored without consent and a name', async () => {
  for (const reply of [{ agree: false }, { agree: CANCEL }, { agree: true, name: CANCEL }]) {
    const site = website();
    const home = tempHome();
    assert.match(await offerLeaderboard(story, { prompts: answers(reply), fetch: site.fetch, home }), /not shared/);
    assert.equal(site.requests.length, 0);
    assert.equal(existsSync(join(home, '.agent-unwrapped')), false);
  }
});

test('the entry holds only the documented fields', () => {
  const entry = storyToLeaderboardEntry(story, 'Asha');
  assert.deepEqual(Object.keys(entry).sort(), ['activeDays', 'agents', 'archetype', 'cost', 'days', 'name', 'sessions', 'tokens']);
  assert.deepEqual(Object.keys(entry.agents[0]).sort(), ['id', 'tokens']);
});

test('names reject empty, long and invisible text', () => {
  for (const name of ['  ', 'x'.repeat(41), 'a\u202Eb', 'a\u200Bb', 'a\nb']) assert.equal(leaderboardNameSchema.safeParse(name).success, false);
  assert.equal(leaderboardNameSchema.parse('प्रिंस 🚀'), 'प्रिंस 🚀');
});

test('the API rejects bad data, other owners and too many requests', async () => {
  const submission = { id: '3b0a3c1e-8d52-4b8e-9a55-0d2f7a1c9e11', ownerToken: 'a'.repeat(64), entry: storyToLeaderboardEntry(story, 'Asha') };
  const post = (site, body) => site.fetch('https://site.test/api/leaderboard', { method: 'POST', body: JSON.stringify(body) });
  const site = website();
  assert.equal((await post(site, submission)).status, 200);
  assert.equal((await post(site, { ...submission, entry: { ...submission.entry, tokens: -1 } })).status, 400);
  assert.equal((await post(site, { ...submission, entry: { ...submission.entry, project: 'secret' } })).status, 400);
  assert.equal((await post(site, { ...submission, padding: 'x'.repeat(9000) })).status, 400);
  assert.equal((await post(site, { ...submission, ownerToken: 'b'.repeat(64) })).status, 403);
  const remove = await site.fetch(`https://site.test/api/leaderboard/${submission.id}`, { method: 'DELETE', headers: { authorization: `Bearer ${'b'.repeat(64)}` } });
  assert.equal(remove.status, 404);
  assert.equal((await getEntry(site.env.DB, submission.id)).name, 'Asha');
  assert.equal((await post(website({ allow: false }), submission)).status, 429);
});

test('a hidden entry is not public', async () => {
  const site = website();
  await offerLeaderboard(story, { prompts: answers({ agree: true, name: 'Asha' }), fetch: site.fetch, home: tempHome() });
  site.env.DB.sqlite.exec('UPDATE leaderboard_entries SET hidden = 1');
  const { entries, totals } = await getLeaderboard(site.env.DB);
  assert.equal(entries.length + totals.people, 0);
});

test('a failed upload does not fail the run', async () => {
  const fetch = async () => { throw new Error('offline'); };
  assert.match(await offerLeaderboard(story, { prompts: answers({ agree: true, name: 'Asha' }), fetch, home: tempHome() }), /not saved, offline/);
});

test('the setup steps ask once, with Yes selected', async (t) => {
  const { CI } = process.env;
  const cwd = process.cwd();
  const site = website();
  const home = tempHome();
  t.after(() => {
    process.chdir(cwd);
    delete process.env.AGENT_UNWRAPPED_NO_OPEN;
    if (CI === undefined) delete process.env.CI; else process.env.CI = CI;
  });
  delete process.env.CI;
  process.env.AGENT_UNWRAPPED_NO_OPEN = '1';
  process.chdir(home);
  const questions = [];
  const prompts = {
    ...answers({ agree: true, name: 'Asha' }),
    intro() {},
    outro() {},
    multiselect: async ({ message }) => (message.startsWith('Which agents') ? ['claude'] : ['story']),
    select: async ({ options }) => options[0].value,
    confirm: async (question) => { questions.push(question); return question.initialValue; },
  };
  const { stdout } = await main([], {
    prompts,
    home,
    isCancel: () => false,
    fetch: site.fetch,
    isInteractive: true,
    collectCcusage: async () => JSON.parse(readFileSync(new URL('../fixtures/ccusage-report.json', import.meta.url))),
    readClaudeExtras: async () => null,
    render: () => '',
  });
  assert.deepEqual(questions.map(({ message, initialValue }) => [message, initialValue]), [['Add your recap to the public leaderboard?', true]]);
  assert.equal(site.requests.length, 1);
  assert.match(stdout, /leaderboard: https:/);
});

test('main asks only in an interactive run with real data', async (t) => {
  const { CI } = process.env;
  t.after(() => { if (CI === undefined) delete process.env.CI; else process.env.CI = CI; });
  delete process.env.CI;
  const out = join(tempHome(), 'story.html');
  const asked = async (argv, isInteractive) => {
    let count = 0;
    await main([...argv, '--no-open', '--out', out], {
      isInteractive,
      collectCcusage: async () => JSON.parse(readFileSync(new URL('../fixtures/ccusage-report.json', import.meta.url))),
      readClaudeExtras: async () => null,
      offerLeaderboard: async () => { count += 1; return ''; },
    });
    return count;
  };
  assert.equal(await asked([], true), 1);
  assert.equal(await asked([], false), 0);
  assert.equal(await asked(['--yes'], true), 0);
  assert.equal(await asked(['--demo'], true), 0);
  assert.equal(await asked(['--no-publish'], true), 0);
  process.env.CI = '1';
  assert.equal(await asked([], true), 0);
});
