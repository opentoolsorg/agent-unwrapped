import { createFileRoute } from '@tanstack/react-router';
import { handleFixtureOg } from './_lib/handlers';

/** Open Graph image (1200×630) for `/w/:id` share pages — fixture-backed until publishing ships. */
export const Route = createFileRoute('/api/og/w/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => handleFixtureOg(params.id, 'social'),
    },
  },
});