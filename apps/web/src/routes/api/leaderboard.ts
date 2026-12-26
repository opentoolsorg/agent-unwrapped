import { createFileRoute } from '@tanstack/react-router';
import { env } from 'cloudflare:workers';
import { handleSubmit } from '../../server/leaderboard/handlers.mjs';

export const Route = createFileRoute('/api/leaderboard')({
  server: {
    handlers: {
      POST: ({ request }) => handleSubmit(request, env),
    },
  },
});
