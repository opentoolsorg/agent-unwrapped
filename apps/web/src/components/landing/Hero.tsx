import { CopyInstallCommand } from '../demo/CopyInstallCommand';

type HeroProps = {
  onWatchDemo?: () => void;
};

export function Hero({ onWatchDemo }: HeroProps) {
  return (
    <section className="aw-hero" aria-labelledby="hero-heading">
      <p className="aw-kicker">✦ Agent Wrapped</p>
      <h1 id="hero-heading">Your coding agents, unwrapped.</h1>
      <p className="aw-hero-lede">
        Discover what you&apos;ve built with AI. Cinematic videos, personalized insights, and a
        public gallery for every agent you ship with.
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
    </section>
  );
}