import React from 'react';
import { Series } from 'remotion';
import type { SceneId, WrappedVideoInput } from './scenes/types.js';
import { FPS, PORTRAIT } from './scenes/shared.js';
import { buildActiveScenes } from './scenes/timeline.js';
import {
  AgentsScene,
  ArchetypeScene,
  BrandRevealScene,
  BusiestHourScene,
  CatchphraseScene,
  ClockScene,
  CtaScene,
  HeatmapScene,
  LinesScene,
  ModelsScene,
  ParallelTerminalsScene,
  ProjectsScene,
  ShareCardScene,
  TokenCounterScene,
} from './scenes/index.js';

export type WrappedVideoProps = {
  data: WrappedVideoInput;
};

function SceneById({ id, data }: { id: SceneId; data: WrappedVideoInput }) {
  switch (id) {
    case 'brand':
      return <BrandRevealScene />;
    case 'agents':
      return <AgentsScene data={data} />;
    case 'tokens':
      return <TokenCounterScene data={data} />;
    case 'clock':
      return <ClockScene data={data} />;
    case 'parallel':
      return <ParallelTerminalsScene data={data} />;
    case 'heatmap':
      return <HeatmapScene data={data} />;
    case 'busiestHour':
      return <BusiestHourScene data={data} />;
    case 'models':
      return <ModelsScene data={data} />;
    case 'projects':
      return <ProjectsScene data={data} />;
    case 'lines':
      return <LinesScene data={data} />;
    case 'catchphrase':
      return <CatchphraseScene data={data} />;
    case 'archetype':
      return <ArchetypeScene data={data} />;
    case 'shareCard':
      return <ShareCardScene data={data} />;
    case 'cta':
      return <CtaScene />;
    default:
      return null;
  }
}

/** Main Remotion composition — stitches PLAN §3 storyboard scenes; skips unsupported segments. */
export const WrappedVideo: React.FC<WrappedVideoProps> = ({ data }) => {
  const { scenes } = buildActiveScenes(data, FPS);

  return (
    <Series>
      {scenes.map((scene) => (
        <Series.Sequence
          key={scene.id}
          durationInFrames={scene.durationInFrames}
          layout="absolute-fill"
        >
          <SceneById id={scene.id} data={data} />
        </Series.Sequence>
      ))}
    </Series>
  );
};

export type WrappedCompositionMeta = {
  id: string;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
  defaultProps: WrappedVideoProps;
};

/** Composition registration payload for a future Remotion entry bundle. */
export function getWrappedCompositionMeta(data: WrappedVideoInput): WrappedCompositionMeta {
  const { durationInFrames } = buildActiveScenes(data, FPS);
  return {
    id: 'AgentWrapped',
    durationInFrames,
    fps: FPS,
    width: PORTRAIT.width,
    height: PORTRAIT.height,
    defaultProps: { data },
  };
}

export { buildActiveScenes, FPS, PORTRAIT };
export type { WrappedVideoInput, SceneId } from './scenes/types.js';