import { WRAPPED_SCENE_TIMELINE } from './scene-timeline.mjs';

/**
 * Instrumental bed sections (hooks) aligned to narrative acts.
 * Asset paths point at procedural placeholders under packages/video/assets/audio/.
 * Replace with licensed stems or user-generated music at render time.
 *
 * @typedef {Object} SoundtrackHook
 * @property {string} id
 * @property {string} label
 * @property {number} startMs
 * @property {number} endMs
 * @property {'intro' | 'groove' | 'lift' | 'outro'} mood
 * @property {string} placeholderAsset Relative path from packages/video/ (no leading slash).
 * @property {boolean} loop Whether the bed loop is intended to repeat inside the window.
 */

/** @type {readonly SoundtrackHook[]} */
export const WRAPPED_SOUNDTRACK_HOOKS = Object.freeze([
  {
    id: 'bed-intro',
    label: 'Brand + agents intro pad',
    startMs: 0,
    endMs: 6_000,
    mood: 'intro',
    placeholderAsset: 'assets/audio/bed-intro-pad.wav',
    loop: false,
  },
  {
    id: 'bed-main',
    label: 'Stats montage groove',
    startMs: 6_000,
    endMs: 39_000,
    mood: 'groove',
    placeholderAsset: 'assets/audio/bed-main-groove.wav',
    loop: true,
  },
  {
    id: 'bed-lift',
    label: 'Catchphrase + archetype lift',
    startMs: 39_000,
    endMs: 48_000,
    mood: 'lift',
    placeholderAsset: 'assets/audio/bed-lift-sting.wav',
    loop: false,
  },
  {
    id: 'bed-outro',
    label: 'Share card + CTA resolve',
    startMs: 48_000,
    endMs: 56_000,
    mood: 'outro',
    placeholderAsset: 'assets/audio/bed-outro-resolve.wav',
    loop: false,
  },
]);

/**
 * Scene-level musical accents (short motifs on top of the bed).
 *
 * @typedef {Object} MotifHook
 * @property {string} id
 * @property {string} sceneId
 * @property {number} atMs Offset from timeline zero (usually scene start).
 * @property {string} placeholderAsset
 */

/** @type {readonly MotifHook[]} */
export const WRAPPED_MOTIF_HOOKS = Object.freeze(
  WRAPPED_SCENE_TIMELINE.filter((s) =>
    ['tokens-counter', 'archetype-reveal', 'cta-make-yours'].includes(s.id),
  ).map((scene) => ({
    id: `motif-${scene.id}`,
    sceneId: scene.id,
    atMs: scene.startMs,
    placeholderAsset:
      scene.id === 'tokens-counter'
        ? 'assets/audio/motif-counter-pulse.wav'
        : scene.id === 'archetype-reveal'
          ? 'assets/audio/motif-archetype-chime.wav'
          : 'assets/audio/motif-cta-sparkle.wav',
  })),
);

/**
 * @typedef {Object} SoundtrackPlan
 * @property {readonly SoundtrackHook[]} beds
 * @property {readonly MotifHook[]} motifs
 */

/**
 * @returns {SoundtrackPlan}
 */
export function buildSoundtrackPlan() {
  return {
    beds: WRAPPED_SOUNDTRACK_HOOKS,
    motifs: WRAPPED_MOTIF_HOOKS,
  };
}