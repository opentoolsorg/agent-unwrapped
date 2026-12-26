import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { WrappedVideoInput } from './types.js';
import { colorForAgent, FadeUp, fonts, SceneShell } from './shared.js';

type Props = { data: WrappedVideoInput };

export const AgentsScene: React.FC<Props> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const agentCount = data.agents.length;
  const headline = `${agentCount} agent${agentCount === 1 ? '' : 's'}. One developer.`;

  return (
    <SceneShell>
      <FadeUp>
        <div
          style={{
            fontFamily: fonts.fontDisplay,
            fontSize: 80,
            lineHeight: 1.1,
            marginBottom: 64,
          }}
        >
          {headline}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          {data.agents.map((agent, index) => {
            const enter = spring({
              frame: frame - 12 - index * 8,
              fps,
              config: { damping: 200 },
            });
            const y = interpolate(enter, [0, 1], [80, 0]);
            const opacity = interpolate(enter, [0, 1], [0, 1]);
            return (
              <div
                key={agent.id}
                style={{
                  opacity,
                  transform: `translateY(${y}px)`,
                  padding: '28px 36px',
                  borderRadius: 20,
                  border: `2px solid ${colorForAgent(agent.id)}`,
                  fontSize: 36,
                  fontWeight: 600,
                  textTransform: 'capitalize',
                  color: colorForAgent(agent.id),
                }}
              >
                {agent.id}
              </div>
            );
          })}
        </div>
      </FadeUp>
    </SceneShell>
  );
};