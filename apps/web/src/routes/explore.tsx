import { useMemo, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { GalleryGrid } from '../components/gallery/GalleryGrid';
import { GalleryToolbar, type SortKey } from '../components/gallery/GalleryToolbar';
import { SiteShell } from '../components/layout/SiteShell';
import {
  getAllAgentFilters,
  getAllArchetypeFilters,
  getGalleryListings,
  type GalleryListing,
} from '../data/gallery';

export const Route = createFileRoute('/explore')({
  loader: () => getGalleryListings(),
  head: () => ({
    meta: [
      { title: 'Leaderboard — Agent Wrapped' },
      {
        name: 'description',
        content: 'Preview the Agent Wrapped leaderboard with sample recaps.',
      },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const listings = Route.useLoaderData();
  const [sort, setSort] = useState<SortKey>('popular');
  const [agentFilter, setAgentFilter] = useState('');
  const [archetypeFilter, setArchetypeFilter] = useState('');

  const agents = useMemo(() => getAllAgentFilters(listings), [listings]);
  const archetypes = useMemo(() => getAllArchetypeFilters(listings), [listings]);

  const filtered = useMemo(() => {
    let rows: GalleryListing[] = listings;
    if (agentFilter) {
      rows = rows.filter((item) => item.agents.includes(agentFilter));
    }
    if (archetypeFilter) {
      rows = rows.filter((item) => item.archetype === archetypeFilter);
    }
    rows = [...rows];
    if (sort === 'newest') {
      rows.sort((a, b) => b.publishedAt - a.publishedAt);
    } else {
      rows.sort((a, b) => b.popularScore - a.popularScore);
    }
    return rows;
  }, [listings, sort, agentFilter, archetypeFilter]);

  return (
    <SiteShell active="explore">
      <div className="page-hero narrow">
        <h1>Leaderboard</h1>
        <p className="lede">Sample recaps. Public submissions are not open yet.</p>
        <details className="leaderboard-help">
          <summary>How do I list my sessions?</summary>
          <p>
            Clone the GitHub repository and run <code>npm install</code>, then run{' '}
            <code>node bin/agent-unwrapped.mjs --private</code> on the machine where you use your
            coding agents to generate a local recap with project and file names hidden.
            Your recap stays on your machine. Leaderboard submissions will require a separate
            publishing step once they open.
          </p>
        </details>
      </div>
      <GalleryToolbar
        sort={sort}
        onSortChange={setSort}
        agentFilter={agentFilter}
        onAgentFilterChange={setAgentFilter}
        archetypeFilter={archetypeFilter}
        onArchetypeFilterChange={setArchetypeFilter}
        agents={agents}
        archetypes={archetypes}
        resultCount={filtered.length}
      />
      <GalleryGrid listings={filtered} />
    </SiteShell>
  );
}