const AGENTS = [
  { name: 'Claude', color: '#d97757' },
  { name: 'Codex', color: '#10a37f' },
  { name: 'OpenCode', color: '#3b82f6' },
  { name: 'Gemini', color: '#60a5fa' },
  { name: 'More', color: '#a78bfa' },
] as const;

export function SupportedAgents() {
  return (
    <section className="aw-section" aria-labelledby="agents-heading">
      <div className="aw-section-head">
        <h2 id="agents-heading">Every agent you ship with</h2>
        <p>One Wrapped across Claude Code, Codex, OpenCode, Gemini, and more.</p>
      </div>
      <div className="aw-agents-row" role="list">
        {AGENTS.map((agent) => (
          <span key={agent.name} className="aw-agent-pill" role="listitem">
            <span
              className="aw-agent-dot"
              style={{ background: agent.color }}
              aria-hidden
            />
            {agent.name}
          </span>
        ))}
      </div>
    </section>
  );
}