import { createFileRoute } from '@tanstack/react-router';
import { FIXTURE_CATALOG } from './_lib/fixtures';

export const Route = createFileRoute('/api/og/')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const body = {
          routes: {
            demo: `${origin}/api/og/demo`,
            wrappedSocial: `${origin}/api/og/w/{id}`,
            wrappedCard: `${origin}/api/og/card/{id}`,
          },
          fixtures: FIXTURE_CATALOG.map((f) => ({
            id: f.id,
            title: f.title,
            ogUrl: `${origin}/api/og/w/${f.id}`,
            cardUrl: `${origin}/api/og/card/${f.id}`,
          })),
        };
        return Response.json(body, {
          headers: { 'Cache-Control': 'public, max-age=300' },
        });
      },
    },
  },
});