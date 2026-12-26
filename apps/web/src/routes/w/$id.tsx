import { createFileRoute, notFound } from '@tanstack/react-router';
import { SiteShell } from '../../components/layout/SiteShell';
import { formatCost, formatCount, formatTokens } from '../../components/leaderboard/format';
import { RecapPlayer } from '../../components/leaderboard/RecapPlayer';
import '../../components/leaderboard/leaderboard.css';
import { fetchLeaderboardEntry } from '../../server/leaderboard/functions';

export const Route = createFileRoute('/w/$id')({
  loader: async ({ params }) => {
    const entry = await fetchLeaderboardEntry({ data: params.id });
    if (!entry) throw notFound();
    return entry;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name}'s recap — Agent Wrapped` },
          { name: 'description', content: `${formatTokens(loaderData.tokens)} tokens · ${loaderData.archetype}` },
        ]
      : [{ title: 'Recap not found — Agent Wrapped' }],
  }),
  notFoundComponent: RecapNotFound,
  component: RecapPage,
});

function RecapNotFound() {
  return (
    <SiteShell>
      <div className="lb-page aw-wrap">
        <h1>Recap not found.</h1>
        <p className="lb-lede">The owner may have removed it.</p>
        <a className="aw-text-link" href="/explore">View the leaderboard <span aria-hidden="true">→</span></a>
      </div>
    </SiteShell>
  );
}

function RecapPage() {
  const entry = Route.useLoaderData();
  return (
    <SiteShell>
      <div className="lb-page aw-wrap lb-detail">
        <div>
          <h1>{entry.name}</h1>
          <p className="lb-lede">{entry.archetype}</p>
          <dl className="lb-totals">
            <div><dt>Tokens</dt><dd>{formatTokens(entry.tokens)}</dd></div>
            <div><dt>Sessions</dt><dd>{formatCount(entry.sessions)}</dd></div>
            <div><dt>Est. cost</dt><dd>{formatCost(entry.cost)}</dd></div>
          </dl>
          <a className="aw-text-link" href="/explore">View the leaderboard <span aria-hidden="true">→</span></a>
        </div>
        <RecapPlayer entry={entry} />
      </div>
    </SiteShell>
  );
}
