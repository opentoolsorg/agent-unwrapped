import type { GalleryWrapped } from '../../data/gallery';
import { agentLabel, formatCost, formatDays, formatTokens } from './format';

type WrappedDetailProps = {
  entry: GalleryWrapped;
  shareUrl: string;
};

export function WrappedDetail({ entry, shareUrl }: WrappedDetailProps) {
  const { wrapped } = entry;
  const topModels = wrapped.models.slice(0, 4);

  return (
    <article className="wrapped-detail">
      <header className="wrapped-hero">
        <p className="wrapped-eyebrow">{entry.archetype}</p>
        <h1>
          {entry.displayName}
          <span className="wrapped-handle">@{entry.handle}</span>
        </h1>
        <p className="wrapped-headline">{entry.headlineStat}</p>
        <p className="wrapped-range">{formatDays(wrapped.range.first, wrapped.range.last)}</p>
      </header>

      <section className="wrapped-stats" aria-label="Headline stats">
        <div className="stat-tile">
          <p className="stat-label">Tokens</p>
          <p className="stat-value">{formatTokens(wrapped.totals.tokens)}</p>
        </div>
        <div className="stat-tile">
          <p className="stat-label">Sessions</p>
          <p className="stat-value">{wrapped.totals.sessions}</p>
        </div>
        <div className="stat-tile">
          <p className="stat-label">Active days</p>
          <p className="stat-value">{wrapped.totals.activeDays}</p>
        </div>
        <div className="stat-tile">
          <p className="stat-label">Est. spend</p>
          <p className="stat-value">{formatCost(wrapped.totals.cost)}</p>
        </div>
      </section>

      <section className="wrapped-panel">
        <h2>Agents</h2>
        <ul className="agent-bars">
          {wrapped.agents.map((agent) => (
            <li key={agent.id}>
              <AgentBar label={agentLabel(agent.id)} value={agent.share ?? 0} />
              <span className="agent-bar-meta">
                {formatTokens(agent.tokens)} · {agent.sessions ?? '—'} sessions
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrapped-panel">
        <h2>Top models</h2>
        <ul className="model-list">
          {topModels.map((model) => (
            <li key={model.name}>
              <strong>{model.name}</strong>
              <span>{formatTokens(model.tokens)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrapped-share">
        <h2>Share</h2>
        <p>Copy this link to share this Wrapped page.</p>
        <div className="share-row">
          <input readOnly value={shareUrl} aria-label="Share URL" className="share-input" />
          <button
            type="button"
            className="share-button"
            onClick={() => {
              void navigator.clipboard?.writeText(shareUrl);
            }}
          >
            Copy link
          </button>
        </div>
      </section>
    </article>
  );
}

function AgentBar({ label, value }: { label: string; value: number }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div className="agent-bar">
      <div className="agent-bar-label">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div className="agent-bar-track" role="presentation">
        <div className="agent-bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}