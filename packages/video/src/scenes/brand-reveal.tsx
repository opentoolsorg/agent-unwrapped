import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { colors, FadeUp, fonts, SceneShell } from './shared.js';

export const BrandRevealScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glow = spring({ frame, fps, config: { damping: 120 } });
  const scale = interpolate(glow, [0, 1], [0.92, 1]);

  return (
    <SceneShell>
      <FadeUp>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              transform: `scale(${scale})`,
              fontFamily: fonts.fontDisplay,
              fontSize: 96,
              lineHeight: 1.1,
            }}
          >
            Your agents,
            <br />
            <span style={{ color: colors.accent }}>unwrapped</span>
          </div>
        </div>
      </FadeUp>
    </SceneShell>
  );
};