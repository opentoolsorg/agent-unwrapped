import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { requireFfmpeg } from './ffmpeg.mjs';
import { FEED, PORTRAIT } from './compositions.mjs';
import { storyToInputProps } from './story-props.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const entryPoint = join(here, 'entry.jsx');

/** @type {Record<'portrait' | 'feed', { id: string, width: number, height: number, fileName: string }>} */
export const VIDEO_FORMATS = {
  portrait: { ...PORTRAIT, fileName: 'wrapped-portrait.mp4' },
  feed: { ...FEED, fileName: 'wrapped-feed.mp4' },
};

let bundlePromise;

function getBundle({ webpackOverride } = {}) {
  if (!bundlePromise) {
    bundlePromise = bundle({
      entryPoint,
      webpackOverride: webpackOverride || ((config) => config),
    });
  }
  return bundlePromise;
}

/**
 * @param {object} story normalized wrapped story
 * @param {{
 *   outputDir?: string,
 *   formats?: Array<'portrait' | 'feed'>,
 *   fps?: number,
 *   bundle?: typeof bundle,
 *   renderMedia?: typeof renderMedia,
 *   selectComposition?: typeof selectComposition,
 *   skipFfmpegCheck?: boolean,
 * }} [options]
 */
export async function renderStoryVideos(story, options = {}) {
  if (!options.skipFfmpegCheck) requireFfmpeg();

  const outputDir = resolve(options.outputDir || '.');
  mkdirSync(outputDir, { recursive: true, mode: 0o700 });

  const formats = options.formats?.length ? options.formats : ['portrait', 'feed'];
  const baseProps = storyToInputProps(story);
  const serveUrl = options.serveUrl ?? (await (options.bundle || getBundle)());

  const render = options.renderMedia || renderMedia;
  const select = options.selectComposition || selectComposition;

  /** @type {Record<string, string>} */
  const files = {};

  for (const format of formats) {
    const spec = VIDEO_FORMATS[format];
    if (!spec) throw new Error(`unknown video format: ${format}`);
    const inputProps = { ...baseProps, layout: format };
    const composition = await select({
      serveUrl,
      id: spec.id,
      inputProps,
    });
    const outputLocation = join(outputDir, spec.fileName);
    await render({
      composition,
      serveUrl,
      codec: 'h264',
      outputLocation,
      inputProps,
      audioCodec: 'aac',
      chromiumOptions: {
        enableMultiProcessOnLinux: true,
      },
      logLevel: options.logLevel || 'error',
    });
    files[format] = outputLocation;
  }

  return { dir: outputDir, files };
}

export { requireFfmpeg, ffmpegAvailable } from './ffmpeg.mjs';