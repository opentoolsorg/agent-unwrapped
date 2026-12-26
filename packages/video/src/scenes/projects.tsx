import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colors, DisplayTitle, FadeUp, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const ProjectsScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const projects = [...(data.claudeExtras?.projects ?? [])]
    .sort((a, b) => (b.edits ?? 0) - (a.edits ?? 0))
    .slice(0, 5);
  const max = Math.max(1, ...projects.map((project) => project.edits ?? 0));
  const extra = (data.claudeExtras?.projectCount ?? projects.length) - projects.length;

  return (
    <SceneShell>
      <FadeUp>
        <DisplayTitle muted="Where work went">Top projects</DisplayTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {projects.map((project, i) => {
            const enter = spring({ frame: frame - 10 - i * 7, fps, config: { damping: 200 } });
            const widthPct = interpolate(enter, [0, 1], [0, ((project.edits ?? 0) / max) * 100]);
            return (
              <div key={project.name ?? i}>
                <div style={{ fontSize: 32, fontWeight: 600, marginBottom: 10 }}>{project.name}</div>
                <div
                  style={{
                    height: 18,
                    width: `${widthPct}%`,
                    backgroundColor: colors.chart[i % colors.chart.length],
                    borderRadius: 6,
                  }}
                />
              </div>
            );
          })}
          {extra > 0 ? (
            <div style={{ color: colors.muted, fontSize: 28, marginTop: 8 }}>+ {extra} more projects</div>
          ) : null}
        </div>
      </FadeUp>
    </SceneShell>
  );
};