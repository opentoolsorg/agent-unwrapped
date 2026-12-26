import { createFileRoute } from '@tanstack/react-router';
import { handleFixtureOg } from './_lib/handlers';

/** Portrait share card PNG (1080×1350, 4:5) matching the story export aspect ratio. */
export const Route = createFileRoute('/api/og/card/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => handleFixtureOg(params.id, 'card'),
    },
  },
});