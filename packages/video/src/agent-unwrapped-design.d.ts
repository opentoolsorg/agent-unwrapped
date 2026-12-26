declare module '@agent-unwrapped/design' {
  export const tokens: {
    color: {
      background: string;
      surface: string;
      ink: string;
      muted: string;
      hot: string;
      positive: string;
      violet: string;
      chart: string[];
      agents: Record<string, string>;
    };
    typography: {
      fontSans: string;
      fontDisplay: string;
      fontMono: string;
    };
  };
}