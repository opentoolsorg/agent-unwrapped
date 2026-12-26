import React from 'react';
import { colors, FadeUp, fonts, SceneShell } from './shared.js';

export const CtaScene: React.FC = () => (
  <SceneShell>
    <FadeUp>
      <p
        style={{
          textAlign: 'center',
          fontFamily: fonts.fontDisplay,
          fontSize: 72,
          lineHeight: 1.1,
          marginBottom: 48,
        }}
      >
        Make yours
      </p>
      <p style={{ textAlign: 'center', fontSize: 30, color: colors.muted, marginBottom: 16 }}>
        agent-wrapped.princepal.dev
      </p>
      <p
        style={{
          textAlign: 'center',
          fontFamily: fonts.fontMono,
          fontSize: 34,
          padding: '20px 28px',
          borderRadius: 16,
          background: colors.surface,
          border: `1px solid ${colors.accent}`,
          color: colors.accent,
        }}
      >
        npx agent-unwrapped
      </p>
    </FadeUp>
  </SceneShell>
);