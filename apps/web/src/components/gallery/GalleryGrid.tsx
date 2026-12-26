import type { GalleryListing } from '../../data/gallery';
import { GalleryCard } from './GalleryCard';

type GalleryGridProps = {
  listings: GalleryListing[];
  emptyMessage?: string;
};

export function GalleryGrid({ listings, emptyMessage = 'No Wrapped stories match these filters yet.' }: GalleryGridProps) {
  if (!listings.length) {
    return <p className="gallery-empty">{emptyMessage}</p>;
  }
  return (
    <div className="gallery-grid">
      {listings.map((listing) => (
        <GalleryCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}