import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colors, DisplayTitle, FadeUp, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const ParallelTerminalsScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const peak = data.claudeExtras?.peakParallel ?? 1;
  const count = Math.min(Math.max(peak, 1), 8);

  return (
    <SceneShell>
      <FadeUp>
        <DisplayTitle muted="Parallel power">Max agents at once</DisplayTitle>
        <p style={{ fontFamily: fonts.fontMono, fontSize: 88, margin: '0 0 40px', color: colors.accent }}>
          {peak}×
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {Array.from({ length: count }).map((_, i) => {
            const enter = spring({ frame: frame - 8 - i * 5, fps, config: { damping: 200 } });
            const scale = interpolate(enter, [0, 1], [0.6, 1]);
            const opacity = interpolate(enter, [0, 1], [0, 1]);
            return (
              <div
                key={i}
                style={{
                  opacity,
                  transform: `scale(${scale})`,
                  background: colors.surface,
                  borderRadius: 12,
                  padding: 16,
                  border: `1px solid ${colors.muted}33`,
                  fontFamily: fonts.fontMono,
                  fontSize: 18,
                }}
              >
                <div style={{ color: colors.positive }}>{'$ agent --task '}{i + 1}</div>
                <div style={{ color: colors.muted, marginTop: 8 }}>running…</div>
              </div>
            );
          })}
        </div>
      </FadeUp>
    </SceneShell>
  );
};