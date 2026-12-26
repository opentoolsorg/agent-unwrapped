import { createFileRoute, notFound } from '@tanstack/react-router';
import { WrappedDetail } from '../../components/gallery/WrappedDetail';
import { SiteShell } from '../../components/layout/SiteShell';
import { getGalleryWrapped } from '../../data/gallery';

export const Route = createFileRoute('/w/$id')({
  loader: ({ params }) => {
    const entry = getGalleryWrapped(params.id);
    if (!entry) return null;
    return entry;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: 'Wrapped not found — Agent Wrapped' }] };
    }
    return {
      meta: [
        { title: `${loaderData.displayName}'s Wrapped — Agent Wrapped` },
        {
          name: 'description',
          content: `${loaderData.headlineStat} · ${loaderData.archetype} · @${loaderData.handle}`,
        },
      ],
    };
  },
  component: WrappedPage,
});

function WrappedPage() {
  const entry = Route.useLoaderData();
  if (!entry) {
    throw notFound();
  }

  const sharePath = `/w/${entry.id}`;
  const shareUrl = typeof window === 'undefined' ? sharePath : `${window.location.origin}${sharePath}`;

  return (
    <SiteShell>
      <WrappedDetail entry={entry} shareUrl={shareUrl} />
    </SiteShell>
  );
}