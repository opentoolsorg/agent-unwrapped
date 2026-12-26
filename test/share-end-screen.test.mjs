import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { demoStory } from '@agent-unwrapped/core';
import { render, injectExportMeta, buildExportMeta } from '@agent-unwrapped/story';
import { buildCaptions } from '@agent-unwrapped/core/captions';
import { captionsSafeForStory } from '@agent-unwrapped/shared';
import { main } from '../packages/cli/src/cli.mjs';
import { formatShareEndScreen } from '../packages/cli/src/share-screen.mjs';

test('formatShareEndScreen lists files and share intents', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-share-screen-'));
  writeFileSync(join(dir, 'card.png'), 'png');
  writeFileSync(join(dir, 'captions.txt'), 'caps');
  const story = demoStory({ now: 1800000000000 });
  const text = formatShareEndScreen({ story, exportDir: dir, publishedUrl: 'https://site.test/w/abc' });
  assert.match(text, /Your summary is ready/);
  assert.match(text, /https:\/\/site\.test\/w\/abc/);
  assert.match(text, /twitter\.com\/intent\/tweet/);
  assert.match(text, /linkedin\.com/);
  assert.match(text, /card\.png/);
  assert.match(text, /cannot attach local video/i);
});

test('exported story html includes share bar and export meta', () => {
  const story = demoStory({ now: 1800000000000 });
  let html = render(story);
  html = injectExportMeta(
    html,
    buildExportMeta(story, {
      captions: captionsSafeForStory(story, buildCaptions(story)),
      shareUrl: 'https://site.test/w/demo',
      files: { card: 'card.png', videoPortrait: 'wrapped-portrait.mp4' },
    }),
  );
  assert.match(html, /id="sharebar"/);
  assert.match(html, /data-share="twitter"/);
  assert.match(html, /save-download|videoPortrait/);
  assert.match(html, /initEndingUi|initShareBar/);
  assert.match(html, /ending-share|id="ending-share"/);
  assert.match(html, /https:\/\/site\.test\/w\/demo/);
});

test('CLI demo export prints share end screen', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-cli-share-'));
  const result = await main(['--demo', '--yes', '--no-open', '--no-publish', '--export', dir], {});
  assert.equal(result.exitCode, 0);
  assert.match(result.stdout, /Your summary is ready/);
  assert.match(result.stdout, /twitter\.com\/intent\/tweet/);
  const storyHtml = readFileSync(join(dir, 'story.html'), 'utf8');
  assert.match(storyHtml, /slide share.*sharebar|name:'share'|class="slide share"/);
  assert.match(storyHtml, /id="sharebar"/);
});