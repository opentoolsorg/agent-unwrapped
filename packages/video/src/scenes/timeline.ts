import type { SceneDefinition, SceneId, WrappedVideoInput } from './types.js';

export const STORYBOARD_SCENE_ORDER: SceneId[] = [
  'brand',
  'agents',
  'tokens',
  'clock',
  'parallel',
  'heatmap',
  'busiestHour',
  'models',
  'projects',
  'lines',
  'catchphrase',
  'archetype',
  'shareCard',
  'cta',
];

/** PLAN §3 storyboard segment lengths in seconds. */
const DURATION_SEC: Record<SceneId, number> = {
  brand: 3,
  agents: 3,
  tokens: 4,
  clock: 4,
  parallel: 4,
  heatmap: 4,
  busiestHour: 4,
  models: 4,
  projects: 5,
  lines: 4,
  catchphrase: 4,
  archetype: 5,
  shareCard: 5,
  cta: 3,
};

function extras(data: WrappedVideoInput) {
  return data.claudeExtras ?? {};
}

function videoMeta(data: WrappedVideoInput) {
  return data.video ?? {};
}

function archetypeLabel(data: WrappedVideoInput): string | undefined {
  return data.archetype ?? videoMeta(data).archetype;
}

function catchphraseApproved(data: WrappedVideoInput): boolean {
  if (data.catchphraseApproved === false) return false;
  if (videoMeta(data).catchphraseApproved === false) return false;
  return Boolean(extras(data).catchphrase?.text);
}

export const SCENE_DEFINITIONS: SceneDefinition[] = STORYBOARD_SCENE_ORDER.map((id) => ({
  id,
  durationSec: DURATION_SEC[id],
  isVisible: (data) => {
    switch (id) {
      case 'brand':
      case 'shareCard':
      case 'cta':
        return true;
      case 'agents':
        return data.agents.length > 0;
      case 'tokens':
        return data.totals.tokens > 0;
      case 'clock': {
        const e = extras(data);
        return (e.hours ?? 0) > 0 || (e.sessionHours ?? 0) > 0;
      }
      case 'parallel':
        return (extras(data).peakParallel ?? 0) > 0;
      case 'heatmap':
        return data.daily.length > 0;
      case 'busiestHour': {
        const counts = extras(data).hourCounts;
        return Array.isArray(counts) && counts.some((n) => n > 0);
      }
      case 'models':
        return data.models.length > 0;
      case 'projects': {
        const projects = extras(data).projects;
        return Array.isArray(projects) && projects.length > 0;
      }
      case 'lines':
        return (extras(data).linesAdded ?? 0) > 0;
      case 'catchphrase':
        return catchphraseApproved(data);
      case 'archetype':
        return Boolean(archetypeLabel(data));
      default:
        return false;
    }
  },
}));

export type ActiveScene = {
  id: SceneId;
  durationInFrames: number;
};

export function buildActiveScenes(
  data: WrappedVideoInput,
  fps: number,
): { scenes: ActiveScene[]; durationInFrames: number } {
  const scenes: ActiveScene[] = [];
  for (const def of SCENE_DEFINITIONS) {
    if (!def.isVisible(data)) continue;
    scenes.push({
      id: def.id,
      durationInFrames: Math.round(def.durationSec * fps),
    });
  }
  const durationInFrames = scenes.reduce((sum, s) => sum + s.durationInFrames, 0);
  return { scenes, durationInFrames: Math.max(durationInFrames, fps) };
}

export function getArchetype(data: WrappedVideoInput): string | undefined {
  return archetypeLabel(data);
}

export function getDisplayName(data: WrappedVideoInput): string | undefined {
  return data.displayName ?? videoMeta(data).displayName;
}