import { WRAPPED_SCENE_TIMELINE } from './scene-timeline.mjs';

/**
 * @typedef {Object} SfxMarker
 * @property {string} id
 * @property {'transition' | 'impact' | 'ui' | 'ambient'} kind
 * @property {number} atMs Absolute timeline position in milliseconds.
 * @property {string} [sceneId] Scene this marker is tied to, if any.
 * @property {string} placeholderAsset Relative path under packages/video/.
 * @property {number} [gainDb=0] Suggested mix level offset for the placeholder asset.
 */

/**
 * Deterministic SFX markers synced to scene boundaries and key beats.
 * @type {readonly SfxMarker[]}
 */
export const WRAPPED_SFX_MARKERS = Object.freeze([
  ...WRAPPED_SCENE_TIMELINE.map((scene, index) => ({
    id: `sfx-scene-enter-${scene.id}`,
    kind: index === 0 ? 'ambient' : 'transition',
    atMs: scene.startMs,
    sceneId: scene.id,
    placeholderAsset: index === 0 ? 'assets/audio/sfx-ambient-open.wav' : 'assets/audio/sfx-whoosh-soft.wav',
    gainDb: index === 0 ? -6 : -3,
  })),
  {
    id: 'sfx-tokens-tick-6s',
    kind: 'ui',
    atMs: 6_500,
    sceneId: 'tokens-counter',
    placeholderAsset: 'assets/audio/sfx-tick.wav',
    gainDb: -9,
  },
  {
    id: 'sfx-tokens-tick-7s',
    kind: 'ui',
    atMs: 7_000,
    sceneId: 'tokens-counter',
    placeholderAsset: 'assets/audio/sfx-tick.wav',
    gainDb: -9,
  },
  {
    id: 'sfx-tokens-tick-7_5s',
    kind: 'ui',
    atMs: 7_500,
    sceneId: 'tokens-counter',
    placeholderAsset: 'assets/audio/sfx-tick.wav',
    gainDb: -9,
  },
  {
    id: 'sfx-archetype-hit',
    kind: 'impact',
    atMs: 43_200,
    sceneId: 'archetype-reveal',
    placeholderAsset: 'assets/audio/sfx-hit-mid.wav',
    gainDb: 0,
  },
  {
    id: 'sfx-share-card-shimmer',
    kind: 'ambient',
    atMs: 48_000,
    sceneId: 'share-card',
    placeholderAsset: 'assets/audio/sfx-shimmer.wav',
    gainDb: -6,
  },
  {
    id: 'sfx-cta-resolve',
    kind: 'impact',
    atMs: 55_000,
    sceneId: 'cta-make-yours',
    placeholderAsset: 'assets/audio/sfx-resolve-pluck.wav',
    gainDb: -3,
  },
]);

/**
 * @param {readonly SfxMarker[]} [markers]
 * @param {{ sceneIds?: string[], kinds?: SfxMarker['kind'][] }} [filter]
 */
export function filterSfxMarkers(markers = WRAPPED_SFX_MARKERS, filter = {}) {
  const { sceneIds, kinds } = filter;
  return markers.filter((m) => {
    if (sceneIds && m.sceneId && !sceneIds.includes(m.sceneId)) return false;
    if (kinds && !kinds.includes(m.kind)) return false;
    return true;
  });
}

/**
 * @param {number} atMs
 * @param {readonly SfxMarker[]} [markers]
 */
export function getMarkersAtTime(atMs, markers = WRAPPED_SFX_MARKERS) {
  return markers.filter((m) => m.atMs === atMs);
}