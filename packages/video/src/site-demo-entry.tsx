import { Composition, registerRoot } from 'remotion';
import { SITE_DEMO_FPS, SITE_DEMO_FRAMES, SiteDemo } from './SiteDemo';

function Root() {
  return <Composition id="SiteDemo" component={SiteDemo} durationInFrames={SITE_DEMO_FRAMES} fps={SITE_DEMO_FPS} width={1080} height={1350} />;
}

registerRoot(Root);
