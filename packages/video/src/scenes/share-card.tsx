import React from 'react';
import { spring, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { getDisplayName } from './timeline.js';
import { colorForAgent, colors, formatTokenCount, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const ShareCardScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const scale = interpolate(enter, [0, 1], [0.94, 1]);
  const name = getDisplayName(data) ?? 'My Agent Wrapped';
  const topAgent = data.highlights?.topAgent as { id?: string } | undefined;
  const agentId = topAgent?.id ?? data.agents[0]?.id ?? 'agent';

  return (
    <SceneShell>
      <div
        style={{
          transform: `scale(${scale})`,
          borderRadius: 32,
          padding: 48,
          background: `linear-gradient(145deg, ${colors.surface}, ${colors.background})`,
          border: `2px solid ${colors.accent}55`,
          boxShadow: `0 24px 80px ${colors.accent}33`,
        }}
      >
        <div style={{ fontSize: 26, color: colors.muted, marginBottom: 12 }}>Agent Wrapped 2026</div>
        <div style={{ fontFamily: fonts.fontDisplay, fontSize: 56, marginBottom: 32 }}>{name}</div>
        <div style={{ fontFamily: fonts.fontMono, fontSize: 72, color: colors.accent, marginBottom: 24 }}>
          {formatTokenCount(data.totals.tokens)}
        </div>
        <p style={{ fontSize: 32, color: colorForAgent(agentId), textTransform: 'capitalize' }}>
          Top agent: {agentId}
        </p>
      </div>
    </SceneShell>
  );
};