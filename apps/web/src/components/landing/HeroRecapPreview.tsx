import type { StoryTheme } from './ThemeFlavors';

type HeroRecapPreviewProps = {
  theme: StoryTheme;
};

export function HeroRecapPreview({ theme }: HeroRecapPreviewProps) {
  return (
    <aside className="aw-recap-preview" aria-label="Sample recap preview">
      <article className={`aw-recap-card ${theme}`} aria-live="polite">
        <div className="aw-recap-progress" aria-hidden>
          <i className="on" />
          <i />
          <i />
          <i />
          <i />
        </div>
        {theme === 'print' ? (
          <>
            <p className="aw-recap-kicker">Agent Wrapped · year in code</p>
            <p className="aw-recap-year">2026</p>
            <span className="aw-recap-decor-burst" aria-hidden />
            <span className="aw-recap-decor-smile" aria-hidden />
            <p className="aw-recap-stat">11.1M tokens · 3 agents</p>
          </>
        ) : null}
        {theme === 'pop' ? (
          <>
            <p className="aw-recap-kicker">My year</p>
            <p className="aw-recap-year">2026</p>
            <p className="aw-recap-title">Claude, Codex &amp; friends</p>
            <p className="aw-recap-stat">The Orchestrator archetype</p>
          </>
        ) : null}
        {theme === 'terminal' ? (
          <>
            <p className="aw-recap-prompt">&gt; AGENT_WRAPPED · 2026 / 01</p>
            <p className="aw-recap-prompt">$ npx agent-unwrapped --demo</p>
            <p className="aw-recap-year">11.1M</p>
            <p className="aw-recap-stat">tokens processed locally</p>
          </>
        ) : null}
      </article>
      <div className="aw-recap-controls">
        <button type="button" className="aw-btn aw-btn-primary">
          Play sample
        </button>
        <button type="button" className="aw-btn aw-btn-ghost">
          Download
        </button>
      </div>
    </aside>
  );
}