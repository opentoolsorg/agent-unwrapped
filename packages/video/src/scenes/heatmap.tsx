import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colors, DisplayTitle, FadeUp, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const HeatmapScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const cells = data.daily.slice(-84);
  const max = Math.max(...cells.map((d) => d.tokens), 1);

  return (
    <SceneShell>
      <FadeUp>
        <DisplayTitle muted="Coding activity">Your calendar</DisplayTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 6 }}>
          {cells.map((day, i) => {
            const intensity = day.tokens / max;
            const reveal = interpolate(frame, [i * 0.4, i * 0.4 + 8], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const alpha = 0.15 + intensity * 0.85 * reveal;

            return (
              <div
                key={day.date + String(i)}
                style={{
                  aspectRatio: '1',
                  borderRadius: 4,
                  backgroundColor: colors.accent,
                  opacity: alpha,
                }}
              />
            );

          })}
        </div>
      </FadeUp>
    </SceneShell>
  );
};
