import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

export function render(story) {
  const template = readFileSync(join(here, '..', 'template', 'story.html'), 'utf8');
  const json = JSON.stringify(story).replace(/</g, '\\u003c');
  return template.replace('/*__STORY__*/null', () => json);
}
