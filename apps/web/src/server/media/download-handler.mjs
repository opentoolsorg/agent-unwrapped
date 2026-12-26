import { objectKeyForApprovedMedia } from './keys.mjs';
import { RENDERED_MEDIA_BUCKET_NAME } from './constants.mjs';

const DEMO_VIDEO_PATH = '/agent-wrapped-demo.mp4';

/**
 * @param {{ get?: (key: string) => Promise<{ body?: ReadableStream | null, writeHttpMetadata?: (headers: Headers) => void } | null> }} [bucket]
 * @param {string} wrappedId
 * @param {'video' | 'card'} kind
 * @param {string} requestUrl
 */
export async function handleWrappedMediaDownload(bucket, wrappedId, kind, requestUrl) {
  if (kind !== 'video' && kind !== 'card') {
    return new Response('Unknown media kind', { status: 400 });
  }

  if (bucket?.get) {
    try {
      const key = objectKeyForApprovedMedia(wrappedId, kind);
      const object = await bucket.get(key);
      if (object) {
        const headers = new Headers();
        object.writeHttpMetadata(headers);
        headers.set('Cache-Control', 'public, max-age=3600');
        headers.set(
          'Content-Disposition',
          `attachment; filename="agent-wrapped-${wrappedId}-${kind === 'video' ? 'wrapped.mp4' : 'card.png'}"`,
        );
        return new Response(object.body, { status: 200, headers });
      }
    } catch {
      /* fall through to demo / OG fallbacks */
    }
  }

  if (kind === 'video') {
    const url = new URL(DEMO_VIDEO_PATH, requestUrl);
    return Response.redirect(url.href, 302);
  }

  const cardUrl = new URL(`/api/og/card/${encodeURIComponent(wrappedId)}?download=1`, requestUrl);
  return Response.redirect(cardUrl.href, 302);
}

export { RENDERED_MEDIA_BUCKET_NAME };