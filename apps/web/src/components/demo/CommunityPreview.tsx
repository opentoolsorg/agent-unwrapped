import './community-preview.css';

const SAMPLE = [
  {
    stat: '2.1B tokens',
    handle: '@princepal',
    archetype: 'The Orchestrator',
    agents: 'Claude · Codex',
    detail: '48 projects · 312 sessions',
  },
  {
    stat: '890M tokens',
    handle: '@devtools',
    archetype: 'The Night Owl',
    agents: 'Claude',
    detail: '22 projects · 104 sessions',
  },
  {
    stat: '1.4B tokens',
    handle: '@shipfast',
    archetype: 'The Builder',
    agents: 'Codex · OpenCode',
    detail: '31 projects · 201 sessions',
  },
] as const;

export function CommunityPreview() {
  return (
    <section className="aw-section" aria-labelledby="community-heading">
      <div className="aw-section-head">
        <h2 id="community-heading">Community Wrapped</h2>
        <p>Browse public stories — video previews, headline stats, and archetypes from developers like you.</p>
      </div>
      <div className="aw-community-grid">
        {SAMPLE.map((card) => (
          <a
            key={card.handle}
            href="/explore"
            className="aw-community-card"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div className="aw-community-thumb">Video preview</div>
            <p className="aw-community-stat">{card.stat}</p>
            <p className="aw-community-meta">
              <span className="aw-community-handle">{card.handle}</span>
              <span>{card.archetype}</span>
            </p>
            <p className="aw-community-meta">
              <span>{card.agents}</span>
              <span>{card.detail}</span>
            </p>
          </a>
        ))}
      </div>
    </section>
  );
}