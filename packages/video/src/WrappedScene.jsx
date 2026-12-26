import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { tokens } from '@agent-unwrapped/design';

const fontStack = "'DM Sans', system-ui, sans-serif";
const displayStack = "'Instrument Serif', Georgia, serif";

export function WrappedScene({ year, tokensLabel, costLabel, agents, activeDays, cachePercent, topAgent, tagline, layout }) {
  const frame = useCurrentFrame();
  const { durationInFrames, height } = useVideoConfig();
  const intro = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
  const stats = interpolate(frame, [12, 36], [0, 1], { extrapolateRight: 'clamp' });
  const outro = interpolate(frame, [durationInFrames - 24, durationInFrames - 6], [0, 1], { extrapolateLeft: 'clamp' });

  const isPortrait = layout === 'portrait';
  const heroSize = isPortrait ? Math.round(height * 0.11) : Math.round(height * 0.09);
  const pad = isPortrait ? 72 : 64;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(145deg, ${tokens.colors.surface} 0%, ${tokens.colors.background} 55%, #073043 100%)`,
        color: tokens.colors.text,
        fontFamily: fontStack,
        padding: pad,
        boxSizing: 'border-box',
      }}
    >
      <motionBar opacity={intro} />
      <motionBlock opacity={intro} style={{ marginTop: isPortrait ? 48 : 32 }}>
        <motionGlow>AGENT WRAPPED</motionGlow>
        <h2
          style={{
            margin: '12px 0 0',
            fontFamily: displayStack,
            fontSize: isPortrait ? 52 : 44,
            fontWeight: 400,
            color: tokens.colors.accent,
            letterSpacing: 4,
          }}
        >
          {year}
        </h2>
      </motionBlock>

      <motionBlock
        opacity={stats}
        style={{ marginTop: isPortrait ? height * 0.12 : height * 0.1, transform: `translateY(${(1 - stats) * 24}px)` }}
      >
        <p style={{ margin: 0, fontSize: heroSize, fontWeight: 800, lineHeight: 1, letterSpacing: -2 }}>{tokensLabel}</p>
        <p style={{ margin: '8px 0 0', fontSize: isPortrait ? 36 : 30, color: tokens.colors.muted, fontWeight: 700 }}>tokens</p>
        <p
          style={{
            margin: isPortrait ? '28px 0 0' : '20px 0 0',
            fontSize: isPortrait ? 64 : 52,
            fontWeight: 800,
            color: tokens.colors.chart[4],
            letterSpacing: -1,
          }}
        >
          {costLabel}
        </p>
        <p style={{ margin: '12px 0 0', fontSize: isPortrait ? 28 : 24, color: tokens.colors.muted }}>at public API prices</p>
      </motionBlock>

      <motionBlock opacity={stats} style={{ marginTop: isPortrait ? 48 : 36 }}>
        <p style={{ margin: 0, fontSize: isPortrait ? 32 : 28, fontWeight: 600 }}>
          {agents} agents · {activeDays} active days · {cachePercent}% cache
        </p>
        <p style={{ margin: '18px 0 0', fontSize: isPortrait ? 40 : 34, fontWeight: 800, color: tokens.colors.positive }}>
          Top agent: {topAgent}
        </p>
      </motionBlock>

      <motionBlock
        opacity={outro}
        style={{
          position: 'absolute',
          left: pad,
          right: pad,
          bottom: pad,
          borderTop: `1px solid ${tokens.colors.muted}33`,
          paddingTop: 20,
        }}
      >
        <p style={{ margin: 0, fontSize: isPortrait ? 30 : 26, fontWeight: 700 }}>{tagline}</p>
        <p style={{ margin: '8px 0 0', fontSize: 22, color: tokens.colors.muted }}>computed locally · no transcripts uploaded</p>
      </motionBlock>
    </AbsoluteFill>
  );
}

function motionBlock({ opacity, style, children }) {
  return <motionWrap opacity={opacity} style={style}>{children}</motionWrap>;
}

function motionWrap({ opacity, style, children }) {
  return <motionDiv opacity={opacity} style={style}>{children}</motionDiv>;
}

function motionDiv({ opacity, style, children }) {
  return <div style={{ opacity, ...style }}>{children}</div>;
}

function motionBar({ opacity }) {
  return (
    <div
      style={{
        opacity,
        height: 10,
        width: '88%',
        borderRadius: 6,
        background: `linear-gradient(90deg, ${tokens.colors.chart[3]}, ${tokens.colors.chart[4]}, ${tokens.colors.positive})`,
        transform: 'rotate(-2deg)',
      }}
    />
  );
}

function motionGlow({ children }) {
  return (
    <p
      style={{
        margin: 0,
        fontSize: 38,
        fontWeight: 900,
        letterSpacing: 3,
        color: tokens.colors.text,
        textShadow: `0 0 24px ${tokens.colors.accentDim}88`,
      }}
    >
      {children}
    </p>
  );
}