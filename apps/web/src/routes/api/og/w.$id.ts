import { createFileRoute } from '@tanstack/react-router';
import { env } from 'cloudflare:workers';
import { handleFixtureOg } from './_lib/handlers';

/** Open Graph image (1200×630) for `/w/:id` share pages. */
export const Route = createFileRoute('/api/og/w/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => handleFixtureOg(params.id, 'social', { db: env.DB }),
    },
  },
});