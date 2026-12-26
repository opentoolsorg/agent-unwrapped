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
    const hint = error?.code === 'ERR_MODULE_NOT_FOUND' ? ' Run npm install @agent-unwrapped/video.' : '';
    throw new Error(`Video export is optional and is not installed.${hint}`, { cause: error });
  }
  return video.renderStoryVideos(story, options);
}