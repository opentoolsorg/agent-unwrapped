import { Composition } from 'remotion';
import { FEED, PORTRAIT } from './compositions.mjs';
import { WrappedScene } from './WrappedScene.jsx';

const FPS = 30;
const DURATION_SECONDS = 6;

const defaultProps = {
  year: 2026,
  tokensLabel: '0',
  costLabel: '$0',
  agents: 0,
  activeDays: 0,
  cachePercent: 0,
  topAgent: 'agents',
  tagline: 'npx agent-unwrapped',
  layout: 'portrait',
};

export function RemotionRoot() {
  return (
    <>
      <Composition
        id={PORTRAIT.id}
        component={WrappedScene}
        durationInFrames={FPS * DURATION_SECONDS}
        fps={FPS}
        width={PORTRAIT.width}
        height={PORTRAIT.height}
        defaultProps={{ ...defaultProps, layout: 'portrait' }}
      />
      <Composition
        id={FEED.id}
        component={WrappedScene}
        durationInFrames={FPS * DURATION_SECONDS}
        fps={FPS}
        width={FEED.width}
        height={FEED.height}
        defaultProps={{ ...defaultProps, layout: 'feed' }}
      />
    </>
  );
}