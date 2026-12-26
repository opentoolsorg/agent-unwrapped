import React from 'react';
import type { WrappedVideoInput } from './types.js';
import { colors, DisplayTitle, FadeUp, fonts, SceneShell } from './shared.js';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

type Props = { data: WrappedVideoInput };

function busiestHour(counts: number[]): number {
  let best = 0;
  counts.forEach((c, h) => {
    if (c > counts[best]) best = h;
  });
  return best;
}

export const BusiestHourScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const counts = data.claudeExtras?.hourCounts ?? [];
  const max = Math.max(...counts, 1);
  const peak = busiestHour(counts);
  const progress = spring({ frame: frame - 6, fps, config: { damping: 200 } });

  return (
    <SceneShell>
      <FadeUp>
        <DisplayTitle muted="Busiest hour">When you ship</DisplayTitle>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
          <svg width={360} height={360} viewBox="0 0 360 360">
            {counts.map((c, h) => {
              const angle = (h / 24) * Math.PI * 2 - Math.PI / 2;
              const len = (c / max) * 140 * progress;
              const x2 = 180 + Math.cos(angle) * len;
              const y2 = 180 + Math.sin(angle) * len;
              const barColor = h === peak ? colors.accent : colors.chart[h % colors.chart.length];
              return (
                <line
                  key={h}
                  x1={180}
                  y1={180}
                  x2={x2}
                  y2={y2}
                  stroke={barColor}
                  strokeWidth={h === peak ? 10 : 6}
                  strokeLinecap="round"
                />
              );
            })}
            <circle cx={180} cy={180} r={8} fill={colors.text} />
          </svg>
        </div>
        <p style={{ textAlign: 'center', fontFamily: fonts.fontMono, fontSize: 64, margin: 0 }}>
          {String(peak).padStart(2, '0')}:00
        </p>
      </FadeUp>
    </SceneShell>
  );
};
