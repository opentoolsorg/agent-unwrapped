import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { storyStylesheet } from '@agent-unwrapped/design/story-styles';

const here = dirname(fileURLToPath(import.meta.url));

function storyClientHelpers() {
  return ['projects.mjs', 'soundtrack.mjs']
    .map((file) => readFileSync(join(here, file), 'utf8').replace(/^export /gm, ''))
    .join('\n');
}

export function render(story) {
  const template = readFileSync(join(here, '..', 'template', 'story.html'), 'utf8');
  const json = JSON.stringify(story).replace(/</g, '\\u003c');
  return template
    .replace('/*__STORY__*/null', () => json)
    .replace('/*__STORY_HELPERS__*/', () => storyClientHelpers())
    .replace('/*__STORY_STYLES__*/', () => storyStylesheet());
}
