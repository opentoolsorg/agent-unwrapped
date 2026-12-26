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
      { title: 'Explore community Wrapped — Agent Wrapped' },
      {
        name: 'description',
        content: 'Browse public Agent Wrapped stories from the developer community (fixture preview).',
      },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const listings = Route.useLoaderData();
  const [sort, setSort] = useState<SortKey>('newest');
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
        <p className="eyebrow">Community gallery</p>
        <h1>Explore Wrapped stories</h1>
        <p className="lede">
          Real publishes ship in a later phase — this grid loads deterministic fixture data so we can iterate on layout,
          filters, and share URLs.
        </p>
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