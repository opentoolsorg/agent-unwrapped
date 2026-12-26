declare module '@agent-unwrapped/core' {
  export function demoStory(options?: Record<string, unknown>): Record<string, unknown>;
  export function normalizeCcusage(
    report: Record<string, unknown>,
    options?: Record<string, unknown>,
  ): Record<string, unknown>;
}

declare module '@agent-unwrapped/core/archetype' {
  export const ARCHETYPES: Array<{
    id: string;
    name: string;
    line: string;
    signal: string;
  }>;
  export function classifyArchetype(story: Record<string, unknown>): {
    id: string;
    name: string;
    line: string;
    signal: string;
    slug: string;
  };
  export function archetypeReadmeBadgeMarkdown(
    archetype: { id: string; name: string },
    options?: { wrappedUrl?: string; base?: string },
  ): string;
  export function fixtureArchetypeStats(): Array<{
    id: string;
    name: string;
    line: string;
    signal: string;
    slug: string;
    share: number;
    count: number;
  }>;
}

declare module '@agent-unwrapped/core/demo' {
  export function demoStory(options?: {
    now?: number;
    privateMode?: boolean;
  }): Record<string, unknown>;
}

declare module '@agent-unwrapped/design' {
  const tokens: {
    colors: {
      background: string;
      surface: string;
      text: string;
      muted: string;
      accent: string;
      accentDim: string;
      chart: string[];
    };
    typography: {
      fontDisplay: string;
      fontSans: string;
      fontMono: string;
      scale: Record<string, string>;
    };
    layout: { radiusSm: string; radiusMd: string };
  };
  export { tokens };
  export default tokens;
}