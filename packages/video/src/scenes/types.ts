/** Wrapped model plus optional fields used only for cinematic video. */
export type ClaudeExtras = {
  hours?: number;
  sessionHours?: number;
  peakParallel?: number;
  hourCounts?: number[];
  linesAdded?: number;
  linesRemoved?: number;
  catchphrase?: { text?: string; count?: number };
  projects?: Array<{ name?: string; edits?: number }>;
  projectCount?: number;
  [key: string]: unknown;
};

export type WrappedAgent = {
  id: string;
  tokens: number;
  cost?: number;
  sessions?: number;
  share?: number;
};

export type WrappedModelRow = {
  name: string;
  tokens: number;
  cost?: number;
  agents?: string[];
};

export type DailyRow = {
  date: string;
  tokens: number;
  cost?: number;
};

export type WrappedVideoInput = {
  version: number;
  generatedAt: number;
  private?: boolean;
  totals: {
    tokens: number;
    cost?: number;
    sessions?: number;
    activeDays?: number;
  };
  agents: WrappedAgent[];
  models: WrappedModelRow[];
  daily: DailyRow[];
  highlights?: Record<string, unknown>;
  claudeExtras: ClaudeExtras | null;
  video?: {
    archetype?: string;
    catchphraseApproved?: boolean;
    displayName?: string;
    handle?: string;
  };
  archetype?: string;
  catchphraseApproved?: boolean;
  displayName?: string;
};

export type SceneId =
  | 'brand'
  | 'agents'
  | 'tokens'
  | 'clock'
  | 'parallel'
  | 'heatmap'
  | 'busiestHour'
  | 'models'
  | 'projects'
  | 'lines'
  | 'catchphrase'
  | 'archetype'
  | 'shareCard'
  | 'cta';

export type SceneDefinition = {
  id: SceneId;
  durationSec: number;
  isVisible: (data: WrappedVideoInput) => boolean;
};