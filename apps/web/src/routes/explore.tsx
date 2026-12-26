import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { CopyInstallCommand } from '../components/demo/CopyInstallCommand';
import { SiteShell } from '../components/layout/SiteShell';
import { formatCost, formatCount, formatTokens } from '../components/leaderboard/format';
import { LeaderboardTable } from '../components/leaderboard/LeaderboardTable';
import { RecapPlayer } from '../components/leaderboard/RecapPlayer';
import '../components/leaderboard/leaderboard.css';
import { getSiteUrl } from '../lib/site-url';
import { fetchLeaderboard } from '../server/leaderboard/functions';

const RECAP_COUNT = 6;

export const Route = createFileRoute('/explore')({
  loader: async () => ({ ...(await fetchLeaderboard()), siteOrigin: getSiteUrl() }),
  head: () => ({
    meta: [
      { title: 'Leaderboard — Agent Wrapped' },
      { name: 'description', content: 'See who used the most coding-agent tokens, and play their recaps.' },
    ],
  }),
  component: LeaderboardPage,
});

function LeaderboardPage() {
  const { entries, totals, siteOrigin } = Route.useLoaderData();
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const ranked = entries.map((entry, index) => ({ ...entry, rank: index + 1 }));
  const visible = ranked.filter((entry) => entry.name.toLowerCase().includes(search));

  return (
    <SiteShell>
      <div className="lb-page aw-wrap">
        <header className="lb-top">
          <div>
            <h1>Leaderboard</h1>
            <p className="lb-lede">People who chose to share their coding-agent usage, ranked by tokens.</p>
          </div>
          <CopyInstallCommand />
        </header>

        {entries.length === 0 ? (
          <section className="lb-empty">
            <h2>Nobody is here yet.</h2>
            <p>Run <code>npx agent-unwrapped</code>, choose to join, and enter your name.</p>
          </section>
        ) : (
          <>
            <dl className="lb-totals">
              <div><dt>People</dt><dd>{formatCount(totals.people)}</dd></div>
              <div><dt>Tokens</dt><dd>{formatTokens(totals.tokens)}</dd></div>
              <div><dt>Est. cost</dt><dd>{formatCost(totals.cost)}</dd></div>
            </dl>
            <div className="lb-search">
              <input type="search" aria-label="Search by name" placeholder="Search by name" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            {visible.length > 0 ? <LeaderboardTable entries={visible} /> : <p>No name matches this search.</p>}
            {totals.people > entries.length && <p className="lb-note">This table and its search show the top {entries.length} people.</p>}
            <p className="lb-note">The numbers come from each person's own machine. We do not verify them.</p>

            <section className="lb-recaps" aria-labelledby="recaps-heading">
              <h2 id="recaps-heading">Play the recaps</h2>
              <div className="lb-recap-grid">
                {visible.slice(0, RECAP_COUNT).map((entry) => (
                  <RecapPlayer key={entry.id} entry={entry} pageUrl={`${siteOrigin}/w/${entry.id}`} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </SiteShell>
  );
}
