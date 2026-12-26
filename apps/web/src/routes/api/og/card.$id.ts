import { createFileRoute } from '@tanstack/react-router';
import { env } from 'cloudflare:workers';
import { handleFixtureOg } from './_lib/handlers';

/** Portrait share card PNG (1080×1350, 4:5) matching the story export aspect ratio. */
export const Route = createFileRoute('/api/og/card/$id')({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const download = new URL(request.url).searchParams.get('download') === '1';
        return handleFixtureOg(params.id, 'card', { download, db: env.DB });
      },
    },
  },
});