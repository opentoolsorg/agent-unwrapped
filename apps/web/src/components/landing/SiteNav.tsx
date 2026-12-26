const GITHUB_URL = 'https://github.com/opentoolsorg/agent-unwrapped';

export function SiteNav() {
  return (
    <header className="aw-nav">
      <a href="/" className="aw-brand" aria-label="Agent Wrapped home">
        <span className="aw-brand-mark" aria-hidden>
          ✦
        </span>
        <span>Agent Wrapped</span>
      </a>
      <nav className="aw-nav-links" aria-label="Primary">
        <a href="/explore">Explore</a>
        <a href="/docs">Docs</a>
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a href="/docs/install" className="aw-sponsor">
          Get started
        </a>
        <a href="/dashboard" className="aw-login">
          Login
        </a>
      </nav>
    </header>
  );
}