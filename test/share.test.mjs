import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TWITTER_MAX_TEXT,
  composeShareMessage,
  trimTextForTwitter,
  twitterIntentUrl,
  buildPlatformShareUrl,
  captionsSafeForStory,
} from '@agent-unwrapped/shared';

test('composeShareMessage deduplicates URL', () => {
  assert.equal(composeShareMessage('hello', 'https://x.test/w/1'), 'hello\n\nhttps://x.test/w/1');
  assert.equal(composeShareMessage('see https://x.test/w/1', 'https://x.test/w/1'), 'see https://x.test/w/1');
});

test('trimTextForTwitter respects max length and reserves URL', () => {
  const url = 'https://example.test/w/abc';
  const long = 'x'.repeat(400);
  const trimmed = trimTextForTwitter(long, { reserveForUrl: url });
  assert.ok(trimmed.length <= TWITTER_MAX_TEXT);
  assert.ok(trimmed.endsWith(url));
});

test('twitter intent encodes text and stays within limit', () => {
  const url = twitterIntentUrl('My wrapped recap', 'https://agent-wrapped.test/w/demo');
  assert.match(url, /^https:\/\/twitter\.com\/intent\/tweet\?/);
  const params = new URL(url).searchParams;
  const text = params.get('text');
  assert.ok(text);
  assert.ok(text.length <= TWITTER_MAX_TEXT);
  assert.ok(text.includes('My wrapped recap'));
});

test('platform share URLs are well-formed', () => {
  const input = { text: 'Ship it', url: 'https://example.test/w/1', title: 'Wrapped' };
  for (const platform of ['linkedin', 'threads', 'bluesky', 'reddit', 'whatsapp']) {
    const href = buildPlatformShareUrl(platform, input);
    assert.ok(() => new URL(href), platform);
  }
});

test('captionsSafeForStory strips sensitive project wording when private', () => {
  const caps = captionsSafeForStory(
    { private: true },
    { default: 'Worked in project A (~/secret/path) all year' },
  );
  assert.ok(!caps.default.includes('project A'));
  assert.match(caps.default, /npx agent-unwrapped/);
});