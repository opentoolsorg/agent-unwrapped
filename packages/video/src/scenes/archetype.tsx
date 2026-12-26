import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { getArchetype } from './timeline.js';
import { colors, FadeUp, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const ArchetypeScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const archetype = getArchetype(data) ?? 'The Builder';
  const reveal = spring({ frame: frame - 10, fps, config: { damping: 160 } });
  const y = interpolate(reveal, [0, 1], [60, 0]);
  const opacity = interpolate(reveal, [0, 1], [0, 1]);

  return (
    <SceneShell>
      <FadeUp>
        <p
          style={{
            textAlign: 'center',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            fontSize: 28,
            color: colors.muted,
          }}
        >
          Your archetype
        </p>
        <p
          style={{
            textAlign: 'center',
            marginTop: 24,
            opacity,
            transform: `translateY(${y}px)`,
            fontFamily: fonts.fontDisplay,
            fontSize: 96,
            color: colors.text,
          }}
        >
          {archetype}
        </p>
      </FadeUp>
    </SceneShell>
  );
};