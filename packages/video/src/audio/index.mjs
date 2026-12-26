import { WRAPPED_FPS, WRAPPED_TOTAL_DURATION_MS } from './constants.mjs';
import { WRAPPED_SCENE_TIMELINE } from './scene-timeline.mjs';
import { buildSoundtrackPlan } from './soundtrack-hooks.mjs';
import { WRAPPED_SFX_MARKERS } from './sfx-markers.mjs';
import { withFrameNumbers } from './sync.mjs';

export {
  WRAPPED_FPS,
  WRAPPED_FPS_FALLBACK,
  WRAPPED_TOTAL_DURATION_MS,
  WRAPPED_TOTAL_DURATION_SEC,
} from './constants.mjs';

export {
  WRAPPED_SCENE_TIMELINE,
  assertTimelineIntegrity,
  getSceneById,
} from './scene-timeline.mjs';

export {
  WRAPPED_SOUNDTRACK_HOOKS,
  WRAPPED_MOTIF_HOOKS,
  buildSoundtrackPlan,
} from './soundtrack-hooks.mjs';

export {
  WRAPPED_SFX_MARKERS,
  filterSfxMarkers,
  getMarkersAtTime,
} from './sfx-markers.mjs';

export { msToFrame, frameToMs, withFrameNumbers } from './sync.mjs';

/**
 * Full audio authoring bundle for Remotion / FFmpeg mux step.
 *
 * @param {{ fps?: number }} [opts]
 */
export function buildAudioTimeline(opts = {}) {
  const fps = opts.fps ?? WRAPPED_FPS;
  const { beds, motifs } = buildSoundtrackPlan();

  return {
    fps,
    durationMs: WRAPPED_TOTAL_DURATION_MS,
    scenes: WRAPPED_SCENE_TIMELINE,
    soundtrack: { beds, motifs },
    sfx: WRAPPED_SFX_MARKERS,
    bedsWithFrames: withFrameNumbers(beds, (c) => c.startMs, fps),
    motifsWithFrames: withFrameNumbers(motifs, (c) => c.atMs, fps),
    sfxWithFrames: withFrameNumbers(WRAPPED_SFX_MARKERS, (c) => c.atMs, fps),
  };
}