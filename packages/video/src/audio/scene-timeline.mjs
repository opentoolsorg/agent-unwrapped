import { WRAPPED_TOTAL_DURATION_MS } from './constants.mjs';

/**
 * Deterministic scene timeline for Agent Wrapped cinematic video.
 * Durations are fixed so audio/SFX can be authored once and stay in sync
 * regardless of portrait (9:16) vs feed (4:5) layout.
 *
 * @typedef {Object} WrappedScene
 * @property {string} id Stable scene id for components and audio cues.
 * @property {string} label Human-readable storyboard label.
 * @property {number} startMs Inclusive start time in milliseconds.
 * @property {number} endMs Exclusive end time in milliseconds.
 * @property {number} durationMs Derived duration (endMs - startMs).
 * @property {string} [dataGate] Optional wrapped data key; scene may be skipped when absent.
 */

/** @type {readonly WrappedScene[]} */
export const WRAPPED_SCENE_TIMELINE = Object.freeze([
  {
    id: 'brand-reveal',
    label: 'Your agents, unwrapped',
    startMs: 0,
    endMs: 3_000,
    durationMs: 3_000,
  },
  {
    id: 'agents-intro',
    label: 'Agents. One developer.',
    startMs: 3_000,
    endMs: 6_000,
    durationMs: 3_000,
  },
  {
    id: 'tokens-counter',
    label: 'Tokens counter',
    startMs: 6_000,
    endMs: 10_000,
    durationMs: 4_000,
    dataGate: 'totals.tokens',
  },
  {
    id: 'hours-with-claude',
    label: 'Hours with Claude',
    startMs: 10_000,
    endMs: 14_000,
    durationMs: 4_000,
    dataGate: 'claudeExtras.hours',
  },
  {
    id: 'max-agents',
    label: 'Max agents running simultaneously',
    startMs: 14_000,
    endMs: 18_000,
    durationMs: 4_000,
    dataGate: 'claudeExtras.maxConcurrent',
  },
  {
    id: 'activity-heatmap',
    label: 'Coding activity heatmap',
    startMs: 18_000,
    endMs: 22_000,
    durationMs: 4_000,
    dataGate: 'daily',
  },
  {
    id: 'busiest-hour',
    label: 'Busiest hour',
    startMs: 22_000,
    endMs: 26_000,
    durationMs: 4_000,
    dataGate: 'claudeExtras.busiestHour',
  },
  {
    id: 'favorite-models',
    label: 'Favorite models',
    startMs: 26_000,
    endMs: 30_000,
    durationMs: 4_000,
    dataGate: 'models',
  },
  {
    id: 'projects',
    label: 'Projects breakdown',
    startMs: 30_000,
    endMs: 35_000,
    durationMs: 5_000,
    dataGate: 'projects',
  },
  {
    id: 'lines-added',
    label: 'Lines added',
    startMs: 35_000,
    endMs: 39_000,
    durationMs: 4_000,
    dataGate: 'claudeExtras.linesAdded',
  },
  {
    id: 'catchphrase',
    label: 'Catchphrase kinetic type',
    startMs: 39_000,
    endMs: 43_000,
    durationMs: 4_000,
    dataGate: 'catchphrase',
  },
  {
    id: 'archetype-reveal',
    label: 'Archetype reveal',
    startMs: 43_000,
    endMs: 48_000,
    durationMs: 5_000,
    dataGate: 'archetype',
  },
  {
    id: 'share-card',
    label: 'Final share card',
    startMs: 48_000,
    endMs: 53_000,
    durationMs: 5_000,
  },
  {
    id: 'cta-make-yours',
    label: 'Make yours',
    startMs: 53_000,
    endMs: 56_000,
    durationMs: 3_000,
  },
]);

/**
 * @param {readonly WrappedScene[]} [timeline]
 * @returns {void}
 */
export function assertTimelineIntegrity(timeline = WRAPPED_SCENE_TIMELINE) {
  if (timeline.length === 0) {
    throw new Error('Wrapped scene timeline is empty');
  }
  let cursor = 0;
  for (const scene of timeline) {
    if (scene.startMs !== cursor) {
      throw new Error(
        `Scene "${scene.id}" starts at ${scene.startMs}ms but expected ${cursor}ms`,
      );
    }
    if (scene.durationMs !== scene.endMs - scene.startMs) {
      throw new Error(`Scene "${scene.id}" durationMs does not match end - start`);
    }
    cursor = scene.endMs;
  }
  if (cursor !== WRAPPED_TOTAL_DURATION_MS) {
    throw new Error(
      `Timeline ends at ${cursor}ms but WRAPPED_TOTAL_DURATION_MS is ${WRAPPED_TOTAL_DURATION_MS}`,
    );
  }
}

assertTimelineIntegrity();

/**
 * @param {string} sceneId
 * @param {readonly WrappedScene[]} [timeline]
 */
export function getSceneById(sceneId, timeline = WRAPPED_SCENE_TIMELINE) {
  const scene = timeline.find((s) => s.id === sceneId);
  if (!scene) {
    throw new Error(`Unknown scene id: ${sceneId}`);
  }
  return scene;
}