import { createFileRoute } from '@tanstack/react-router';
import { env } from 'cloudflare:workers';
import { handleRemove } from '../../server/leaderboard/handlers.mjs';

export const Route = createFileRoute('/api/leaderboard/$id')({
  server: {
    handlers: {
      DELETE: ({ request, params }) => handleRemove(request, params.id, env),
    },
  },
});
