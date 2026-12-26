import { ImageResponse } from 'workers-og';
import { buildWrappedCardHtml } from './card-html';
import type { OgLayout, WrappedStory } from './types';
import { OG_SIZES } from './types';

export async function renderWrappedOgImage(
  story: WrappedStory,
  layout: OgLayout = 'social',
): Promise<Response> {
  const { width, height } = OG_SIZES[layout];
  const html = buildWrappedCardHtml(story, layout);

  return new ImageResponse(html, {
    width,
    height,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}

export function ogImageUrlForWrapped(origin: string, fixtureId: string): string {
  const base = origin.replace(/\/$/, '');
  return `${base}/api/og/w/${encodeURIComponent(fixtureId)}`;
}