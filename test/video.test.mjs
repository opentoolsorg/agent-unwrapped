import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from '../lib/cli.mjs';
import { demoStory } from '../lib/demo.mjs';
import { ffmpegAvailable, renderStoryVideos, VIDEO_FORMATS } from '@agent-unwrapped/video';
import { storyToInputProps } from '../packages/video/src/story-props.mjs';

test('parseArgs accepts --video and --no-video', () => {
  assert.equal(parseArgs(['--video']).video, true);
  assert.equal(parseArgs(['--no-video']).noVideo, true);
});

test('storyToInputProps maps core headline fields', () => {
  const story = demoStory({ now: 1800000000000 });
  const props = storyToInputProps(story);
  assert.equal(props.year, 2027);
  assert.ok(props.tokensLabel.length > 0);
  assert.ok(props.costLabel.startsWith('$'));
  assert.ok(props.agents >= 3);
});

test('VIDEO_FORMATS match portrait and feed specs', () => {
  assert.equal(VIDEO_FORMATS.portrait.width, 1080);
  assert.equal(VIDEO_FORMATS.portrait.height, 1920);
  assert.equal(VIDEO_FORMATS.feed.width, 1080);
  assert.equal(VIDEO_FORMATS.feed.height, 1350);
});

test('renderStoryVideos uses injected renderer without bundling', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-video-mock-'));
  const calls = [];
  const result = await renderStoryVideos(demoStory({ now: 1800000000000 }), {
    outputDir: dir,
    skipFfmpegCheck: true,
    serveUrl: '/mock-bundle',
    selectComposition: async ({ id, inputProps }) => {
      calls.push({ phase: 'select', id, layout: inputProps.layout });
      return {
        id,
        width: id === 'Portrait' ? 1080 : 1080,
        height: id === 'Portrait' ? 1920 : 1350,
        fps: 30,
        durationInFrames: 180,
        defaultProps: {},
        props: inputProps,
      };
    },
    renderMedia: async (opts) => {
      calls.push({ phase: 'render', id: opts.composition.id, output: opts.outputLocation });
    },
  });
  assert.equal(calls.length, 4);
  assert.equal(result.files.portrait, join(dir, 'wrapped-portrait.mp4'));
  assert.equal(result.files.feed, join(dir, 'wrapped-feed.mp4'));
});

const hasFfmpeg = ffmpegAvailable();
const ci = Boolean(process.env.CI);

test(
  'renderStoryVideos writes MP4s when FFmpeg is available',
  { skip: !hasFfmpeg || ci ? 'FFmpeg not available or skipped in CI' : false },
  async () => {
    const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-video-ffmpeg-'));
    const result = await renderStoryVideos(demoStory({ now: 1800000000000 }), {
      outputDir: dir,
      formats: ['feed'],
      logLevel: 'error',
    });
    const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', result.files.feed], {
      encoding: 'utf8',
    });
    assert.equal(probe.status, 0);
    assert.match(probe.stdout.trim(), /^1080,1350/);
  },
);

test('ffmpegAvailable is false when ffmpeg missing', () => {
  const original = process.env.PATH;
  process.env.PATH = '';
  try {
    assert.equal(ffmpegAvailable(), false);
  } finally {
    process.env.PATH = original;
  }
});