import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colors, DisplayTitle, FadeUp, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const ClockScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hours = data.claudeExtras?.hours ?? data.claudeExtras?.sessionHours ?? 0;
  const progress = spring({ frame: frame - 10, fps, config: { damping: 180 } });
  const shown = interpolate(progress, [0, 1], [0, hours]);
  const angle = (shown / Math.max(hours, 1)) * 360;
  const size = 420;

  return (
    <SceneShell>
      <FadeUp>
        <DisplayTitle muted="Time with agents">Hours in the flow</DisplayTitle>
        <div style={{ display: 'flex', alignItems: 'center', gap: 48 }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle cx={size / 2} cy={size / 2} r={size / 2 - 12} fill="none" stroke={colors.surface} strokeWidth={16} />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={size / 2 - 12}
              fill="none"
              stroke={colors.accent}
              strokeWidth={16}
              strokeDasharray={`${(angle / 360) * (Math.PI * (size - 24))} ${Math.PI * (size - 24)}`}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              strokeLinecap="round"
            />
          </svg>
          <p style={{ fontFamily: fonts.fontMono, fontSize: 96, margin: 0, color: colors.text }}>
            {shown.toFixed(1)}
            <span style={{ fontSize: 40, color: colors.muted, marginLeft: 12 }}>hrs</span>
          </p>
        </div>
      </FadeUp>
    </SceneShell>
  );
};
