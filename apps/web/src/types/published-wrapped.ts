export type PublishedWrapped = {
  version: 1;
  generatedAt: number;
  private: false;
  range: {
    first: number | null;
    last: number | null;
    days: number;
  };
  totals: {
    tokens: number;
    inputTokens: number;
    outputTokens: number;
    cacheCreationTokens: number;
    cacheReadTokens: number;
    cost: number;
    sessions: number;
    activeDays: number;
  };
  agents: Array<{
    id: string;
    tokens: number;
    cost: number;
    sessions?: number;
    share?: number;
  }>;
  models: Array<{
    name: string;
    tokens: number;
    cost: number;
    agents: string[];
  }>;
  highlights: {
    peakDay?: { date?: string; tokens?: number } | null;
    peakMonth?: { month?: string; tokens?: number } | null;
    topAgent?: { id?: string; tokens?: number } | null;
    topModel?: { name?: string } | null;
    cacheShare?: number;
  };
  archetype?: string;
  displayName?: string;
  handle?: string;
};