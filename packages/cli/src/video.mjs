/**
 * Lazy-load video rendering so Remotion/ffmpeg are not pulled in unless --video is used.
 * @param {object} story
 * @param {{ outputDir?: string, formats?: Array<'portrait' | 'feed'> }} [options]
 */
export async function renderStoryVideo(story, options = {}) {
  let video;
  try {
    video = await import('@agent-unwrapped/video');
  } catch (error) {
    if (error?.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    throw new Error('Video export is not in the npm package yet. Run it from a source checkout: https://github.com/princepal9120/agent-unwrapped', { cause: error });
  }
  return video.renderStoryVideos(story, options);
}