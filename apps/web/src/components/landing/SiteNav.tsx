const GITHUB_URL = 'https://github.com/princepal9120/agent-unwrapped';

export function SiteNav() {
  return (
    <header className="aw-nav aw-wrap">
      <a href="/" className="aw-brand" aria-label="Agent Wrapped home">
        <img src="/favicon.svg" width={32} height={32} alt="" />
        <span>Agent Wrapped</span>
      </a>
      <nav className="aw-nav-links" aria-label="Primary">
        <a href="/explore">Leaderboard</a>
        <a href={GITHUB_URL}>GitHub <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
  );
}
