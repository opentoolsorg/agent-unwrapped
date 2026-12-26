import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { demoStory } from '@agent-unwrapped/core';
import {
  storyToPublishedPayload,
  parsePublishChoice,
  parsePublishVisibilityFlag,
  buildPublishBundle,
  publishUploadBody,
  writePublishBundle,
  uploadPublishedBundle,
  maybePublishAfterExport,
} from '@agent-unwrapped/cli';
import { validatePublishedWrapped } from '@agent-unwrapped/shared';

test('parsePublishChoice maps local / unlisted / community', () => {
  assert.equal(parsePublishChoice(''), 'local');
  assert.equal(parsePublishChoice('2'), 'unlisted');
  assert.equal(parsePublishChoice('community'), 'community');
  assert.equal(parsePublishChoice('nope'), null);
});

test('storyToPublishedPayload validates and strips local-only fields', () => {
  const story = demoStory({ now: 1800000000000, privateMode: false });
  assert.ok(story.claudeExtras);
  assert.ok(story.daily?.length);
  const payload = storyToPublishedPayload(story);
  validatePublishedWrapped(payload);
  assert.equal(payload.private, false);
  assert.equal('claudeExtras' in payload, false);
  assert.equal('daily' in payload, false);
  assert.equal('monthly' in payload, false);
});

test('storyToPublishedPayload rejects private stories', () => {
  const story = demoStory({ now: 1800000000000, privateMode: true });
  assert.throws(() => storyToPublishedPayload(story), /non-private/i);
});

test('publishUploadBody never includes raw log fields', () => {
  const story = demoStory({ now: 1800000000000, privateMode: false });
  const bundle = buildPublishBundle({
    stats: storyToPublishedPayload(story),
    visibility: 'unlisted',
    id: 'test-id',
  });
  const body = publishUploadBody(bundle);
  const serialized = JSON.stringify(body);
  assert.doesNotMatch(serialized, /claudeExtras/);
  assert.doesNotMatch(serialized, /"daily"/);
  assert.doesNotMatch(serialized, /"monthly"/);
  assert.equal(body.visibility, 'unlisted');
  assert.equal(body.wrapped.private, false);
});

test('writePublishBundle writes private-mode publish.json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-publish-'));
  const story = demoStory({ now: 1800000000000, privateMode: false });
  const bundle = buildPublishBundle({ stats: storyToPublishedPayload(story), visibility: 'local' });
  const path = writePublishBundle(dir, bundle);
  assert.equal(statSync(path).mode & 0o777, 0o600);
  const saved = JSON.parse(readFileSync(path, 'utf8'));
  assert.equal(saved.visibility, 'local');
  assert.ok(saved.stats.totals.tokens > 0);
});

test('uploadPublishedBundle posts only publish-safe JSON', async () => {
  const story = demoStory({ now: 1800000000000, privateMode: false });
  const bundle = buildPublishBundle({ stats: storyToPublishedPayload(story), visibility: 'community', id: 'abc' });
  let bodyText;
  const prev = process.env.AGENT_WRAPPED_PUBLISH_URL;
  process.env.AGENT_WRAPPED_PUBLISH_URL = 'https://example.test/publish';
  try {
    const result = await uploadPublishedBundle(bundle, {
      fetch: async (_url, init) => {
        bodyText = init.body;
        return { ok: true, json: async () => ({ url: 'https://example.test/w/abc' }) };
      },
    });
    assert.equal(result.uploaded, true);
    assert.match(bodyText, /"wrapped"/);
    assert.doesNotMatch(bodyText, /catchphrase/);
  } finally {
    if (prev === undefined) delete process.env.AGENT_WRAPPED_PUBLISH_URL;
    else process.env.AGENT_WRAPPED_PUBLISH_URL = prev;
  }
});

test('maybePublishAfterExport defaults to local with --yes', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-publish-yes-'));
  const story = demoStory({ now: 1800000000000, privateMode: false });
  const line = await maybePublishAfterExport({
    opts: { yes: true },
    story,
    exportDir: dir,
  });
  assert.match(line, /kept local/);
  assert.ok(readFileSync(join(dir, 'publish.json'), 'utf8').includes('"visibility": "local"'));
});

test('maybePublishAfterExport skips when private and user chose share', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-publish-private-'));
  const story = demoStory({ now: 1800000000000, privateMode: true });
  const line = await maybePublishAfterExport({
    opts: { publish: 'unlisted' },
    story,
    exportDir: dir,
  });
  assert.match(line, /publish skipped/i);
});