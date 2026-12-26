import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { storyStylesheet } from '@agent-unwrapped/design/story-styles';

const here = dirname(fileURLToPath(import.meta.url));

function storyClientHelpers() {
  const src = readFileSync(join(here, 'projects.mjs'), 'utf8');
  return src.replace(/^export /gm, '');
}

export function render(story) {
  const template = readFileSync(join(here, '..', 'template', 'story.html'), 'utf8');
  const json = JSON.stringify(story).replace(/</g, '\\u003c');
  return template
    .replace('/*__STORY__*/null', () => json)
    .replace('/*__PROJECTS_HELPERS__*/', () => storyClientHelpers())
    .replace('/*__STORY_STYLES__*/', () => storyStylesheet());
}
