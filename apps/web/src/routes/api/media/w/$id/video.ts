import { createFileRoute } from '@tanstack/react-router';
import { env } from 'cloudflare:workers';
import { handleWrappedMediaDownload } from '../../../../../server/media/download-handler.mjs';

export const Route = createFileRoute('/api/media/w/$id/video')({
  server: {
    handlers: {
      GET: async ({ params, request }) =>
        handleWrappedMediaDownload(env.RENDERED_MEDIA, params.id, 'video', request.url),
    },
  },
});