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
          <img src="/favicon.svg" width={28} height={28} alt="" />
          Agent Wrapped
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link to="/explore" className={active === 'explore' ? 'nav-link active' : 'nav-link'}>
            Leaderboard
          </Link>
          <a className="nav-link" href="https://github.com/opentoolsorg/agent-unwrapped" rel="noreferrer">
            GitHub
          </a>
        </nav>
      </header>
      <main className="site-main">{children}</main>
    </div>
  );
}