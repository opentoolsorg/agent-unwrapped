import { Link } from '@tanstack/react-router';
import type { GalleryListing } from '../../data/gallery';
import { agentLabel } from './format';

type GalleryCardProps = {
  listing: GalleryListing;
};

export function GalleryCard({ listing }: GalleryCardProps) {
  const agentChips = listing.agents.slice(0, 3);
  return (
    <article className="gallery-card">
      <Link to="/w/$id" params={{ id: listing.id }} className="gallery-card-link">
        <div className={`gallery-card-preview agents-${listing.agents.length}`}>
          <p className="gallery-card-stat">{listing.headlineStat}</p>
          <p className="gallery-card-archetype">{listing.archetype}</p>
        </div>
        <div className="gallery-card-body">
          <div className="gallery-card-meta">
            <span className="gallery-card-handle">@{listing.handle}</span>
            <span className="gallery-card-name">{listing.displayName}</span>
          </div>
          <ul className="gallery-card-agents" aria-label="Agents">
            {agentChips.map((agent) => (
              <li key={agent} className={`agent-chip agent-${agent}`}>
                {agentLabel(agent)}
              </li>
            ))}
          </ul>
          <p className="gallery-card-foot">
            {listing.projectCount} projects · {listing.sessionCount} sessions
          </p>
        </div>
      </Link>
    </article>
  );
}