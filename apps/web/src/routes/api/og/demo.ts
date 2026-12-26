import { createFileRoute } from '@tanstack/react-router';
import { handleFixtureOg } from './_lib/handlers';

/** Default marketing OG image using the deterministic demo fixture. */
export const Route = createFileRoute('/api/og/demo')({
  server: {
    handlers: {
      GET: async () => handleFixtureOg('demo', 'social'),
    },
  },
});