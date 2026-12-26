import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colors, DisplayTitle, FadeUp, formatTokenCount, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const ModelsScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [...data.models].sort((a, b) => b.tokens - a.tokens).slice(0, 5);
  const max = rows[0]?.tokens ?? 1;

  return (
    <SceneShell>
      <FadeUp>
        <DisplayTitle muted="Favorite models">By token volume</DisplayTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {rows.map((row, i) => {
            const enter = spring({ frame: frame - 8 - i * 6, fps, config: { damping: 200 } });
            const widthPct = interpolate(enter, [0, 1], [0, (row.tokens / max) * 100]);
            return (
              <div key={row.name} style={{ width: '100%' }}>
                <div
                  style={{
                    fontFamily: fonts.fontMono,
                    fontSize: 22,
                    marginBottom: 8,
                    color: colors.muted,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {row.name}
                </div>
                <div
                  style={{
                    height: 28,
                    width: `${widthPct}%`,
                    borderRadius: 8,
                    background: `linear-gradient(90deg, ${colors.accent}, ${colors.accentDim})`,
                  }}
                />
                <div style={{ marginTop: 6, fontSize: 20, color: colors.text }}>
                  {formatTokenCount(row.tokens)}
                </div>
              </div>
            );
          })}
        </div>
      </FadeUp>
    </SceneShell>
  );
};