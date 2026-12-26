declare module '@agent-unwrapped/design' {
  export const tokens: {
    color: {
      background: string;
      surface: string;
      ink: string;
      muted: string;
      primary: string;
      primaryDim: string;
      hot: string;
      positive: string;
      violet: string;
      chart: string[];
      agents: Record<string, string>;
    };
    colors: {
      background: string;
      accent: string;
      text: string;
      muted: string;
    };
    typography: {
      fontSans: string;
      fontDisplay: string;
      fontMono: string;
    };
  };
}