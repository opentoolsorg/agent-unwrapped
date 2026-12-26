import { Link, createFileRoute } from '@tanstack/react-router';
import { SiteShell } from '../components/layout/SiteShell';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [{ title: 'Agent Wrapped' }],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteShell active="home">
      <div className="page-hero">
        <p className="eyebrow">Your coding agents, unwrapped</p>
        <h1>Discover what you built with AI</h1>
        <p className="lede">
          Landing polish ships in a sibling thread — for now jump into the community gallery or install the CLI locally.
        </p>
        <div className="hero-actions">
          <Link to="/explore" className="button primary">
            Explore community
          </Link>
          <code className="install-snippet">npx agent-unwrapped</code>
        </div>
      </div>
    </SiteShell>
  );
}