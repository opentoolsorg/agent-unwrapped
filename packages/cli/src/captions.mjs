import { buildCaptions as buildCaptionsCore } from '@agent-unwrapped/core/captions';

export { agentLabel, buildCaptions } from '@agent-unwrapped/core/captions';

/** @deprecated use buildCaptions(story).default */
export function captionFor(story) {
  return buildCaptionsCore(story).default;
}

export const EXPORT_FORMATS = {
  '4x5': {
    aspectRatio: '4:5',
    label: 'feed',
    width: 1080,
    height: 1350,
    cardFile: 'card.png',
    cardSvgFile: 'card.svg',
    cardHtmlFile: 'card.html',
    recommendedCaptions: ['default', 'linkedin', 'instagram'],
  },
  '9x16': {
    aspectRatio: '9:16',
    label: 'portrait',
    width: 1080,
    height: 1920,
    cardFile: 'card-9x16.png',
    cardSvgFile: 'card-9x16.svg',
    cardHtmlFile: 'card-9x16.html',
    slidesDir: 'slides',
    slideWidth: 540,
    slideHeight: 960,
    recommendedCaptions: ['default', 'twitter', 'instagram', 'threads'],
  },
};

export function formatCaptionsFile(story) {
  const caps = buildCaptionsCore(story);
  const lines = [
    '# agent-unwrapped social captions',
    '# Edit before posting. Generated locally — no transcripts uploaded.',
    '',
  ];
  for (const [key, text] of Object.entries(caps)) {
    lines.push(`[${key}]`, text, '');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

export function formatMetadataSidecar(story, formatKey) {
  const format = EXPORT_FORMATS[formatKey];
  const caps = buildCaptionsCore(story);
  const recommended = format.recommendedCaptions || ['default'];
  const captions = Object.fromEntries(recommended.map((k) => [k, caps[k] ?? caps.default]));
  const payload = {
    version: 1,
    generatedAt: story.generatedAt || new Date().toISOString(),
    demo: Boolean(story.demo),
    aspectRatio: format.aspectRatio,
    label: format.label,
    width: format.width,
    height: format.height,
    assets: {
      card: format.cardFile,
      cardSvg: format.cardSvgFile,
    },
    captions,
    recommendedCaptions: recommended,
  };
  if (format.slidesDir) {
    payload.assets.slidesDir = format.slidesDir;
    payload.slideWidth = format.slideWidth;
    payload.slideHeight = format.slideHeight;
  }
  return `${JSON.stringify(payload, null, 2)}\n`;
}