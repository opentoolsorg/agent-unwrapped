import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, chmodSync, readFileSync, existsSync, writeFileSync, statSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  captionFor,
  cardSvg,
  exportStory,
  buildCaptions,
  formatCaptionsFile,
  formatMetadataSidecar,
  EXPORT_FORMATS,
} from '../lib/export.mjs';
import { demoStory } from '../lib/demo.mjs';

test('caption and card SVG escape user-influenced text', () => {
  const story = demoStory({ now: 1800000000000 });
  story.highlights.topAgent.id = '<script>alert(1)</script>';
  assert.match(captionFor(story), /tokens across/);
  const svg = cardSvg(story);
  assert.ok(!svg.includes('<script>alert'));
  assert.ok(svg.includes('&lt;script&gt;'));
});

test('social caption variants include platform-specific copy', () => {
  const story = demoStory({ now: 1800000000000 });
  const caps = buildCaptions(story);
  assert.match(caps.default, /agent-unwrapped/);
  assert.match(caps.linkedin, /Computed locally/);
  assert.match(caps.instagram, /#AI/);
  const file = formatCaptionsFile(story);
  assert.match(file, /\[twitter\]/);
  assert.match(file, /\[linkedin\]/);
  assert.ok(file.includes(caps.threads));
});

test('format sidecars describe 4:5 and 9:16 assets with caption hints', () => {
  const story = demoStory({ now: 1800000000000 });
  const feed = JSON.parse(formatMetadataSidecar(story, '4x5'));
  const portrait = JSON.parse(formatMetadataSidecar(story, '9x16'));
  assert.equal(feed.aspectRatio, '4:5');
  assert.equal(feed.width, EXPORT_FORMATS['4x5'].width);
  assert.equal(feed.assets.card, 'card.png');
  assert.ok(feed.captions.linkedin);
  assert.equal(portrait.aspectRatio, '9:16');
  assert.equal(portrait.slideWidth, 540);
  assert.equal(portrait.slideHeight, 960);
  assert.equal(portrait.assets.slidesDir, 'slides');
});

test('card SVG supports portrait 9:16 dimensions', () => {
  const story = demoStory({ now: 1800000000000 });
  const svg = cardSvg(story, '9x16');
  assert.match(svg, /width="1080" height="1920"/);
  assert.match(svg, /viewBox="0 0 1080 1920"/);
});

test('export writes core artifacts even without a browser', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-export-'));
  const story = demoStory({ now: 1800000000000 });
  const result = await exportStory(story, '<html>story</html>', join(dir, 'out'), { browser: null });
  assert.equal(result.browser, false);
  assert.match(result.warning, /Chrome/);
  assert.ok(existsSync(join(dir, 'out', 'story.html')));
  assert.ok(existsSync(join(dir, 'out', 'post.txt')));
  assert.ok(existsSync(join(dir, 'out', 'captions.txt')));
  assert.ok(existsSync(join(dir, 'out', 'card.svg')));
  assert.ok(existsSync(join(dir, 'out', 'card-9x16.svg')));
  assert.ok(existsSync(join(dir, 'out', '4x5.sidecar.json')));
  assert.ok(existsSync(join(dir, 'out', '9x16.sidecar.json')));
  assert.equal(statSync(join(dir, 'out', 'story.html')).mode & 0o777, 0o600);
  assert.equal(statSync(join(dir, 'out')).mode & 0o777, 0o700);
});

test('export uses injected screenshot implementation when browser exists', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-export-'));
  const story = demoStory({ now: 1800000000000 });
  const calls = [];
  const result = await exportStory(story, '<html>story</html>', join(dir, 'out'), {
    browser: '/bin/true',
    slideCount: 2,
    screenshotFile: async (browser, url, output) => { calls.push({ browser, url, output }); writeFileSync(output, 'png'); },
  });
  assert.equal(result.browser, true);
  assert.equal(result.slides.length, 2);
  assert.equal(calls.length, 4);
  assert.match(readFileSync(join(dir, 'out', 'captions.txt'), 'utf8'), /\[bluesky\]/);
  assert.ok(existsSync(join(dir, 'out', 'card.png')));
  assert.ok(existsSync(join(dir, 'out', 'card-9x16.png')));
});

test('export does not chmod a preexisting shared export directory', async () => {
  const root = mkdtempSync(join(tmpdir(), 'agent-unwrapped-export-existing-'));
  const dir = join(root, 'shared');
  mkdirSync(dir, { mode: 0o755 });
  chmodSync(dir, 0o755);
  await exportStory(demoStory({ now: 1800000000000 }), '<html></html>', dir, { browser: null });
  assert.equal(statSync(dir).mode & 0o777, 0o755);
});

test('export clears numbered slides left by an older longer story', async () => {
  const root = mkdtempSync(join(tmpdir(), 'agent-unwrapped-export-stale-'));
  const dir = join(root, 'out');
  mkdirSync(join(dir, 'slides'), { recursive: true });
  writeFileSync(join(dir, 'slides', '99.png'), 'old');
  await exportStory(demoStory({ now: 1800000000000 }), '<html></html>', dir, { browser: null });
  assert.equal(existsSync(join(dir, 'slides', '99.png')), false);
});

test('overwriting a readable story artifact leaves the replacement private', async () => {
  const root = mkdtempSync(join(tmpdir(), 'agent-unwrapped-export-overwrite-'));
  const dir = join(root, 'out');
  mkdirSync(dir);
  writeFileSync(join(dir, 'story.html'), 'old', { mode: 0o644 });
  chmodSync(join(dir, 'story.html'), 0o644);
  await exportStory(demoStory({ now: 1800000000000 }), '<html>new</html>', dir, { browser: null });
  assert.equal(statSync(join(dir, 'story.html')).mode & 0o777, 0o600);
  assert.equal(readFileSync(join(dir, 'story.html'), 'utf8'), '<html>new</html>');
});