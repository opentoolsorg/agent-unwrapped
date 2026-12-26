import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { storyStylesheet } from '@agent-unwrapped/design/story-styles';
import { shareClientSource } from './share-client.mjs';

const here = dirname(fileURLToPath(import.meta.url));

function storyClientHelpers() {
  return ['projects.mjs', 'soundtrack.mjs']
    .map((file) => readFileSync(join(here, file), 'utf8').replace(/^export /gm, ''))
    .join('\n');
}

export function injectExportMeta(html, meta) {
  const json = JSON.stringify(meta ?? null).replace(/</g, '\\u003c');
  const line = `const exportMeta = ${json};`;
  if (/const exportMeta = /.test(html)) {
    return html.replace(/const exportMeta = [\s\S]*?;/, line);
  }
  return html.replace('/*__EXPORT_META__*/null', () => json);
}

export function buildExportMeta(story, options = {}) {
  const captions = options.captions || {};
  const files = options.files || {};
  return {
    captions,
    defaultCaption: options.defaultCaption || 'twitter',
    shareUrl: options.shareUrl || null,
    files,
  };
}

export function render(story) {
  const template = readFileSync(join(here, '..', 'template', 'story.html'), 'utf8');
  const json = JSON.stringify(story).replace(/</g, '\\u003c');
  return template
    .replace('/*__STORY__*/null', () => json)
    .replace('/*__STORY_HELPERS__*/', () => storyClientHelpers())
    .replace('/*__STORY_SHARE__*/', () => shareClientSource)
    .replace('/*__EXPORT_META__*/null', 'null')
    .replace('/*__STORY_STYLES__*/', () => storyStylesheet());
}
