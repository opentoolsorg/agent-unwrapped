import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colors, FadeUp, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const CatchphraseScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const text = data.claudeExtras?.catchphrase?.text ?? '';
  const count = data.claudeExtras?.catchphrase?.count ?? 0;
  const pop = spring({ frame: frame - 6, fps, config: { damping: 120, stiffness: 180 } });
  const scale = interpolate(pop, [0, 1], [0.7, 1]);

  return (
    <SceneShell>
      <FadeUp>
        <p
          style={{
            textAlign: 'center',
            transform: `scale(${scale})`,
            fontFamily: fonts.fontDisplay,
            fontSize: 92,
            lineHeight: 1.15,
            color: colors.accent,
          }}
        >
          &ldquo;{text}&rdquo;
        </p>
        <p style={{ textAlign: 'center', marginTop: 32, fontSize: 32, color: colors.muted }}>
          Said {count} times
        </p>
      </FadeUp>
    </SceneShell>
  );
};