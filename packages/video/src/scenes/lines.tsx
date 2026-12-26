import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colors, DisplayTitle, FadeUp, formatNumber, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

const SNIPPETS = [
  '+ export function buildScenePlan(data) {',
  '+   return scenes.filter((s) => s.isVisible(data));',
  '+ }',
  '// ship it',
  '+ const wrapped = await loadFixture("wrapped-demo.json");',
  '+ await renderMedia({ composition: WrappedVideo });',
];

export const LinesScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const linesAdded = data.claudeExtras?.linesAdded ?? 0;
  const scroll = interpolate(frame, [0, 120], [0, SNIPPETS.length * 48], {
    extrapolateRight: 'clamp',
  });

  return (
    <SceneShell>
      <FadeUp>
        <DisplayTitle muted="Lines added">{formatNumber(linesAdded)} written</DisplayTitle>
        <div
          style={{
            fontFamily: fonts.fontMono,
            fontSize: 26,
            lineHeight: '48px',
            height: 280,
            overflow: 'hidden',
            borderRadius: 16,
            background: colors.surface,
            padding: 24,
            border: `1px solid ${colors.muted}33`,
          }}
        >
          <div style={{ transform: `translateY(-${scroll}px)` }}>
            {[...SNIPPETS, ...SNIPPETS].map((line, idx) => (
              <div key={idx} style={{ color: line.startsWith('+') ? colors.positive : colors.muted }}>
                {line}
              </div>
            ))}
          </div>
        </div>
      </FadeUp>
    </SceneShell>
  );
};