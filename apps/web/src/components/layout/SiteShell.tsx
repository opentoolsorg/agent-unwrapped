import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';

type SiteShellProps = {
  children: ReactNode;
  active?: 'home' | 'explore';
};

export function SiteShell({ children, active }: SiteShellProps) {
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden>
            ✦
          </span>
          Agent Wrapped
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link to="/explore" className={active === 'explore' ? 'nav-link active' : 'nav-link'}>
            Explore
          </Link>
          <Link to="/docs" className="nav-link">
            Docs
          </Link>
          <Link to="/archetypes" className="nav-link">
            Archetypes
          </Link>
          <a className="nav-link" href="https://github.com/opentoolsorg/agent-unwrapped" rel="noreferrer">
            GitHub
          </a>
          <Link to="/docs/install" className="nav-link nav-cta">
            Get started
          </Link>
        </nav>
      </header>
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <p>Fixture gallery preview — publish your own with <code>npx agent-unwrapped</code></p>
      </footer>
    </div>
  );
}