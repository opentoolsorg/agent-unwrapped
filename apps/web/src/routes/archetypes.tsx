import { createFileRoute } from '@tanstack/react-router';
import {
  ARCHETYPES,
  archetypeReadmeBadgeMarkdown,
  classifyArchetype,
  fixtureArchetypeStats,
} from '@agent-unwrapped/core/archetype';
import { demoStory } from '@agent-unwrapped/core/demo';
import { tokens } from '@agent-unwrapped/design';

const demoArchetype = classifyArchetype(demoStory({ now: 1_800_000_000_000, privateMode: false }));
const communityStats = fixtureArchetypeStats();

export const Route = createFileRoute('/archetypes')({
  head: () => ({
    meta: [
      { title: 'Archetypes — Agent Wrapped' },
      {
        name: 'description',
        content:
          'Six developer archetypes from your coding-agent usage: Orchestrator, Polyglot, Night Shift, and more.',
      },
    ],
  }),
  component: ArchetypesPage,
});

function ArchetypesPage() {
  return (
    <main style={{ maxWidth: '56rem', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>
      <p style={{ color: tokens.colors.muted, fontSize: '0.85rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Community
      </p>
      <h1
        style={{
          fontFamily: tokens.typography.fontDisplay,
          fontSize: tokens.typography.scale.hero,
          lineHeight: 1.05,
          margin: '0.35rem 0 1rem',
        }}
      >
        Developer archetypes
      </h1>
      <p style={{ color: tokens.colors.muted, lineHeight: 1.65, maxWidth: '38rem' }}>
        Every Wrapped ends with a personality read based on how you work with agents—parallel runs,
        model mix, late nights, cache habits, and prompt shape. The demo storyline resolves to{' '}
        <strong style={{ color: tokens.colors.text }}>{demoArchetype.name}</strong>.
      </p>

      <section style={{ marginTop: '2.75rem' }} aria-labelledby="stats-heading">
        <h2 id="stats-heading" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          Community mix (fixture data)
        </h2>
        <p style={{ color: tokens.colors.muted, fontSize: '0.9rem', marginBottom: '1.25rem' }}>
          Aggregated distribution preview until published Wrapped stories feed live stats. Total sample:{' '}
          {communityStats.reduce((n, s) => n + s.count, 0).toLocaleString()} developers.
        </p>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.65rem' }}>
          {communityStats.map((row) => (
            <li key={row.id} id={row.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                <span style={{ width: '10.5rem', fontWeight: 600 }}>{row.name}</span>
                <span style={{ color: tokens.colors.muted, fontSize: '0.85rem' }}>
                  {(row.share * 100).toFixed(0)}% · {row.count.toLocaleString()}
                </span>
              </div>
              <div
                style={{
                  height: '0.45rem',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.06)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.round(row.share * 100)}%`,
                    height: '100%',
                    background: `linear-gradient(90deg, ${tokens.colors.accent}, ${tokens.colors.accentDim})`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginTop: '3rem' }} aria-labelledby="catalog-heading">
        <h2 id="catalog-heading" style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>
          The six archetypes
        </h2>
        <div
          style={{
            display: 'grid',
            gap: '1rem',
            gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))',
          }}
        >
          {ARCHETYPES.map((arch) => (
            <article
              key={arch.id}
              style={{
                padding: '1.15rem 1.2rem',
                borderRadius: tokens.layout.radiusMd,
                background: tokens.colors.surface,
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem' }}>{arch.name}</h3>
              <p style={{ margin: '0 0 0.75rem', color: tokens.colors.muted, fontSize: '0.9rem', lineHeight: 1.5 }}>
                {arch.line}
              </p>
              <p style={{ margin: 0, fontSize: '0.75rem', color: tokens.colors.muted }}>
                Signal: {arch.signal}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginTop: '3rem' }} aria-labelledby="badge-heading">
        <h2 id="badge-heading" style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>
          GitHub README badge
        </h2>
        <p style={{ color: tokens.colors.muted, lineHeight: 1.6, marginBottom: '1rem' }}>
          Add a badge after you publish a Wrapped (or link to this page). Synthetic examples live in{' '}
          <code style={{ color: tokens.colors.text }}>fixtures/badges/</code> in the repo.
        </p>
        <pre
          style={{
            padding: '1rem',
            borderRadius: tokens.layout.radiusSm,
            background: '#050508',
            overflow: 'auto',
            fontSize: '0.8rem',
            lineHeight: 1.5,
          }}
        >
          <code>{archetypeReadmeBadgeMarkdown(demoArchetype, { wrappedUrl: 'https://agent-wrapped.princepal.dev/w/demo-fixture' })}</code>
        </pre>
        <p style={{ color: tokens.colors.muted, fontSize: '0.85rem', marginTop: '0.75rem' }}>
          Run <code>node bin/agent-unwrapped.mjs --demo --json</code> locally, classify with{' '}
          <code>@agent-unwrapped/core/archetype</code>, and paste the markdown into your README.
        </p>
      </section>
    </main>
  );
}