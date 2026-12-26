import { WRAPPED_FPS } from './constants.mjs';

/**
 * @param {number} ms
 * @param {number} [fps]
 */
export function msToFrame(ms, fps = WRAPPED_FPS) {
  return Math.round((ms / 1000) * fps);
}

/**
 * @param {number} frame
 * @param {number} [fps]
 */
export function frameToMs(frame, fps = WRAPPED_FPS) {
  return (frame / fps) * 1000;
}

/**
 * Attach frame numbers to time-based cues for Remotion compositions.
 *
 * @template {object} T
 * @param {readonly T[]} cues
 * @param {(cue: T) => number} getMs
 * @param {number} [fps]
 * @returns {Array<T & { frame: number }>}
 */
export function withFrameNumbers(cues, getMs, fps = WRAPPED_FPS) {
  return cues.map((cue) => ({
    ...cue,
    frame: msToFrame(getMs(cue), fps),
  }));
}