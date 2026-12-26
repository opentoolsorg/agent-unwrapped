import { getFixtureMeta, loadFixtureStory } from './fixtures';
import { renderWrappedOgImage } from './render';
import type { OgLayout } from './types';

export async function handleFixtureOg(
  fixtureId: string,
  layout: OgLayout,
): Promise<Response> {
  const meta = getFixtureMeta(fixtureId);
  const story = loadFixtureStory(fixtureId);
  if (!meta || !story) {
    return new Response('Wrapped fixture not found', { status: 404 });
  }
  return renderWrappedOgImage(story, layout);
}