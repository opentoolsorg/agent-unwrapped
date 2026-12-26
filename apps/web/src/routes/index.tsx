import { Link, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Home,
});

function Home() {
  return (
    <main style={{ padding: '3rem 1.5rem', maxWidth: '42rem' }}>
      <p style={{ color: 'var(--muted)', marginBottom: '0.5rem' }}>Agent Wrapped</p>
      <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '2.25rem', margin: '0 0 1rem' }}>
        Your coding agents, unwrapped.
      </h1>
      <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
        Full marketing site lands in Phase 3. For now, explore how we classify builders into
        archetypes from usage signals.
      </p>
      <Link
        to="/archetypes"
        style={{
          display: 'inline-block',
          marginTop: '1.5rem',
          padding: '0.65rem 1.1rem',
          borderRadius: '0.5rem',
          background: 'var(--accent)',
          color: '#0a0a0f',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        View archetypes
      </Link>
    </main>
  );
}