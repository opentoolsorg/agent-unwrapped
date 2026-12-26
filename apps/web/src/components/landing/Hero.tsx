import { CopyInstallCommand } from '../demo/CopyInstallCommand';

const activity = [
  0, 4, 0, 2, 1, 0, 3, 1, 2,
  0, 3, 2, 1, 0, 3, 2, 4, 0,
  0, 0, 1, 1, 4, 2, 2, 1, 2,
  0, 1, 0, 3, 2, 4, 3, 0, 4,
  0, 1, 2, 4, 1, 3, 0, 4, 1,
  2, 0, 1, 3, 0, 2, 3, 4, 3,
];

export function Hero() {
  return (
    <section className="aw-hero aw-wrap" aria-labelledby="hero-heading">
      <div className="aw-hero-copy">
        <h1 id="hero-heading">Your year<br />in code.</h1>
        <p className="aw-hero-lede">
          Turn your Claude Code, Codex, and OpenCode sessions into a shareable story, card, and video. Generated on your machine.
        </p>
        <CopyInstallCommand />
        <a className="aw-text-link" href="#demo">Watch the demo <span aria-hidden="true">→</span></a>
      </div>

      <div className="aw-hero-art">
        <div className="aw-activity-grid" aria-hidden="true">
          {activity.map((level, index) => <span key={index} data-level={level} />)}
        </div>
        <div className="aw-year-tile" aria-hidden="true">2026</div>
        <div className="aw-recap-card">
          <p className="aw-recap-label">Sample recap</p>
          <p className="aw-recap-number">312</p>
          <p className="aw-recap-unit">coding sessions</p>
          <p className="aw-recap-agents">Claude Code · Codex · OpenCode</p>
        </div>
      </div>
    </section>
  );
}
