import { useState } from 'react';
import { CopyInstallCommand } from '../demo/CopyInstallCommand';
import { HeroRecapPreview } from './HeroRecapPreview';
import { ThemeFlavors, type StoryTheme } from './ThemeFlavors';

type HeroProps = {
  onWatchDemo?: () => void;
};

export function Hero({ onWatchDemo }: HeroProps) {
  const [theme, setTheme] = useState<StoryTheme>('print');

  return (
    <section className="aw-hero-grid" aria-labelledby="hero-heading">
      <div className="aw-hero-copy">
        <p className="aw-kicker">Agent Wrapped</p>
        <h1 id="hero-heading">
          Your coding agents, unwrapped.
        </h1>
        <p className="aw-hero-lede">
          Turn Claude Code, Codex, OpenCode, and every local agent on your machine into shareable recap
          cards, an interactive story, and cinematic video. Free, local-first, no upload required.
        </p>
        <CopyInstallCommand />
        <div className="aw-hero-actions">
          <button type="button" className="aw-btn aw-btn-primary" onClick={onWatchDemo}>
            Watch demo
          </button>
          <a href="/explore" className="aw-btn aw-btn-ghost">
            Explore community
          </a>
        </div>
        <ThemeFlavors value={theme} onChange={setTheme} />
      </div>
      <HeroRecapPreview theme={theme} />
    </section>
  );
}