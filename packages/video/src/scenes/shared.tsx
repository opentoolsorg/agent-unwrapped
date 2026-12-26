import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { tokens as designTokens } from '@agent-unwrapped/design';

<<<<<<< HEAD
const { color, typography } = designTokens;

/** Scene-level aliases aligned with @agent-unwrapped/design token shape. */
export const colors = {
  background: color.background,
  surface: color.surface,
  text: color.ink,
  muted: color.muted,
  accent: color.hot,
  accentDim: color.violet,
  positive: color.positive,
  claude: color.agents.claude,
  codex: color.agents.codex,
  opencode: color.agents.opencode,
  chart: color.chart,
};

export const fonts = typography;
=======
const palette = designTokens.color;

/** Scene-friendly aliases over canonical design tokens. */
export const colors = {
  background: palette.background,
  surface: palette.surface,
  text: palette.ink,
  muted: palette.muted,
  accent: palette.hot,
  accentDim: palette.violet,
  positive: palette.positive,
  chart: palette.chart,
  claude: palette.agents.claude ?? palette.chart[0],
  codex: palette.agents.codex ?? palette.chart[1],
  opencode: palette.agents.opencode ?? palette.chart[2],
};

export const fonts = {
  fontSans: designTokens.typography.fontSans,
  fontDisplay: designTokens.typography.fontDisplay,
  fontMono: designTokens.typography.fontMono,
};
>>>>>>> 606c926 (fix: restore core exports, design tokens for video scenes, and CI build)

export const PORTRAIT = { width: 1080, height: 1920 } as const;
export const FPS = 30;

export function formatTokenCount(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }
  return String(Math.round(value));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

const agentColor: Record<string, string> = {
  claude: colors.claude,
  codex: colors.codex,
  opencode: colors.opencode,
};

export function colorForAgent(id: string): string {
  return agentColor[id] ?? colors.chart[0];
}

type SceneShellProps = {
  children: React.ReactNode;
  fadeEdges?: boolean;
};

export const SceneShell: React.FC<SceneShellProps> = ({ children, fadeEdges = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const opacity = fadeEdges
    ? interpolate(frame, [0, 12, durationInFrames - 12, durationInFrames], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.background,
        color: colors.text,
        fontFamily: fonts.fontSans,
        opacity,
      }}
    >
      <AbsoluteFill
        style={{
          padding: '96px 72px',
          justifyContent: 'center',
          alignItems: 'stretch',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

type FadeUpProps = {
  children: React.ReactNode;
  delay?: number;
};

export const FadeUp: React.FC<FadeUpProps> = ({ children, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  const translateY = interpolate(progress, [0, 1], [36, 0]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);
  return (
    <div style={{ transform: `translateY(${translateY}px)`, opacity }}>{children}</div>
  );
};

export const DisplayTitle: React.FC<{ children: React.ReactNode; muted?: string }> = ({
  children,
  muted,
}) => (
  <div style={{ marginBottom: 48 }}>
    {muted ? (
      <div
        style={{
          fontSize: 28,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: colors.muted,
          marginBottom: 16,
        }}
      >
        {muted}
      </div>
    ) : null}
    <div
      style={{
        fontFamily: fonts.fontDisplay,
        fontSize: 88,
        lineHeight: 1.05,
        fontWeight: 400,
      }}
    >
      {children}
    </div>
  </div>
);