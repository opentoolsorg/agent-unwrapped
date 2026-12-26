import { createFileRoute, notFound } from '@tanstack/react-router';
import { SiteShell } from '../../components/layout/SiteShell';
import { formatCost, formatCount, formatTokens } from '../../components/leaderboard/format';
import { RecapPlayer } from '../../components/leaderboard/RecapPlayer';
import { ShareBar } from '../../components/share/ShareBar';
import { getSiteUrl } from '../../lib/site-url';
import '../../components/leaderboard/leaderboard.css';
import { fetchLeaderboardEntry } from '../../server/leaderboard/functions';

export const Route = createFileRoute('/w/$id')({
  loader: async ({ params }) => {
    const entry = await fetchLeaderboardEntry({ data: params.id });
    if (!entry) throw notFound();
    const origin = getSiteUrl();
    return { entry, pageUrl: `${origin}/w/${params.id}`, origin };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: 'Recap not found — Agent Wrapped' }] };
    }
    const { entry, pageUrl, origin } = loaderData;
    const description = `${formatTokens(entry.tokens)} tokens · ${entry.archetype}`;
    const ogImage = `${origin}/api/og/w/${encodeURIComponent(entry.id)}`;
    return {
      meta: [
        { title: `${entry.name}'s recap — Agent Wrapped` },
        { name: 'description', content: description },
        { property: 'og:title', content: `${entry.name}'s Agent Wrapped` },
        { property: 'og:description', content: description },
        { property: 'og:image', content: ogImage },
        { property: 'og:url', content: pageUrl },
        { property: 'og:type', content: 'website' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: `${entry.name}'s Agent Wrapped` },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: ogImage },
      ],
    };
  },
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
  const { entry, pageUrl } = Route.useLoaderData();
  const cardHref = `/api/og/card/${encodeURIComponent(entry.id)}?download=1`;
  const videoHref = `/api/media/w/${encodeURIComponent(entry.id)}/video`;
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
          <ShareBar
            pageUrl={pageUrl}
            headline={entry}
            title={`${entry.name}'s Agent Wrapped`}
            downloadCardHref={cardHref}
            downloadVideoHref={videoHref}
          />
          <a className="aw-text-link" href="/explore">View the leaderboard <span aria-hidden="true">→</span></a>
        </div>
        <RecapPlayer entry={entry} pageUrl={pageUrl} />
      </div>
    </SiteShell>
  );
}