import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colors, DisplayTitle, FadeUp, formatTokenCount, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const TokenCounterScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - 8, fps, config: { damping: 200 } });
  const value = Math.round(interpolate(progress, [0, 1], [0, data.totals.tokens]));
  const label = formatTokenCount(value);

  return (
    <SceneShell>
      <FadeUp>
        <DisplayTitle muted="Tokens processed">Across every session</DisplayTitle>
        <div
          style={{
            fontFamily: fonts.fontMono,
            fontSize: 120,
            fontWeight: 700,
            color: colors.accent,
            letterSpacing: '-0.04em',
          }}
        >
          {label}
        </div>
      </FadeUp>
    </SceneShell>
  );
};