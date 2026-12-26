/** Headline fields used to render OG cards (aligned with @agent-unwrapped/shared). */
export type WrappedStory = {
  generatedAt: number;
  totals: {
    tokens: number;
    cost: number;
    activeDays: number;
    sessions?: number;
  };
  agents: Array<{ id: string; tokens?: number; share?: number }>;
  highlights?: {
    cacheShare?: number;
    topAgent?: { id: string } | null;
  };
  claudeExtras?: Record<string, unknown> | null;
  displayName?: string;
  handle?: string;
  archetype?: string;
};

export type OgLayout = 'social' | 'card';

export const OG_SIZES: Record<OgLayout, { width: number; height: number }> = {
  social: { width: 1200, height: 630 },
  card: { width: 1080, height: 1350 },
};