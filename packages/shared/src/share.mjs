/** @typedef {'twitter' | 'linkedin' | 'threads' | 'bluesky' | 'reddit' | 'whatsapp'} SharePlatform */

export const TWITTER_MAX_TEXT = 280;

const REPO_URL = 'https://github.com/princepal9120/agent-unwrapped';
const NPX_LINE = 'npx agent-unwrapped';

/**
 * Join caption and link for sharing. Omits duplicate URL segments.
 * @param {string} text
 * @param {string | null | undefined} url
 */
export function composeShareMessage(text, url) {
  const base = String(text ?? '').trim();
  const link = String(url ?? '').trim();
  if (!link) return base;
  if (!base) return link;
  if (base.includes(link)) return base;
  return `${base}\n\n${link}`;
}

/**
 * Trim text for X intents, preserving a trailing URL when present.
 * @param {string} text
 * @param {{ maxLength?: number, reserveForUrl?: string }} [opts]
 */
export function trimTextForTwitter(text, opts = {}) {
  const maxLength = opts.maxLength ?? TWITTER_MAX_TEXT;
  const reserve = opts.reserveForUrl ? `\n\n${opts.reserveForUrl}` : '';
  const limit = Math.max(1, maxLength - reserve.length);
  let body = String(text ?? '').trim();
  if (body.length <= limit) return body + reserve;
  const slice = body.slice(0, limit - 1).trimEnd();
  const trimmed = slice.endsWith('…') ? slice : `${slice}…`;
  return trimmed + reserve;
}

/**
 * @param {string} text
 * @param {string | null | undefined} url
 */
export function twitterIntentUrl(text, url) {
  const message = trimTextForTwitter(composeShareMessage(text, url));
  const params = new URLSearchParams();
  params.set('text', message);
  return `https://twitter.com/intent/tweet?${params}`;
}

/**
 * @param {string} url
 */
export function linkedInShareUrl(url) {
  const params = new URLSearchParams({ url });
  return `https://www.linkedin.com/sharing/share-offsite/?${params}`;
}

/**
 * LinkedIn does not reliably prefill body text; this opens the composer with text when supported.
 * @param {string} text
 * @param {string | null | undefined} url
 */
export function linkedInIntentUrl(text, url) {
  const message = composeShareMessage(text, url);
  const params = new URLSearchParams({ shareActive: 'true', text: message });
  return `https://www.linkedin.com/feed/?${params}`;
}

/**
 * @param {string} text
 * @param {string | null | undefined} url
 */
export function threadsIntentUrl(text, url) {
  const params = new URLSearchParams({ text: composeShareMessage(text, url) });
  return `https://www.threads.net/intent/post?${params}`;
}

/**
 * @param {string} text
 * @param {string | null | undefined} url
 */
export function blueskyIntentUrl(text, url) {
  const params = new URLSearchParams({ text: composeShareMessage(text, url) });
  return `https://bsky.app/intent/compose?${params}`;
}

/**
 * @param {string} title
 * @param {string | null | undefined} url
 */
export function redditSubmitUrl(title, url) {
  const params = new URLSearchParams();
  if (url) params.set('url', url);
  params.set('title', title);
  return `https://www.reddit.com/submit?${params}`;
}

/**
 * @param {string} text
 * @param {string | null | undefined} url
 */
export function whatsappShareUrl(text, url) {
  const params = new URLSearchParams({ text: composeShareMessage(text, url) });
  return `https://wa.me/?${params}`;
}

/**
 * @param {SharePlatform | 'copy'} platform
 * @param {{ text: string, url?: string | null, title?: string }} input
 */
export function buildPlatformShareUrl(platform, input) {
  const text = input.text ?? '';
  const url = input.url ?? null;
  const title = input.title ?? (text.slice(0, 120) || 'My Agent Wrapped');
  switch (platform) {
    case 'twitter':
      return twitterIntentUrl(text, url);
    case 'linkedin':
      return linkedInIntentUrl(text, url);
    case 'threads':
      return threadsIntentUrl(text, url);
    case 'bluesky':
      return blueskyIntentUrl(text, url);
    case 'reddit':
      return redditSubmitUrl(title, url);
    case 'whatsapp':
      return whatsappShareUrl(text, url);
    default:
      throw new Error(`unknown share platform: ${platform}`);
  }
}

/** Default install CTA when no published Wrapped link exists yet. */
export function defaultShareUrl() {
  return REPO_URL;
}

export function defaultRepoCaptionLine() {
  return NPX_LINE;
}

/**
 * Never leak private project labels into share copy.
 * @param {object} story
 * @param {Record<string, string>} captions
 */
export function captionsSafeForStory(story, captions) {
  if (!story?.private) return captions;
  const install = defaultRepoCaptionLine();
  const scrub = (value) =>
    String(value)
      .replace(/project [A-Z]/gi, 'my projects')
      .replace(/\([^)]*[/\\~][^)]*\)/g, '')
      .replace(/"[^(]+"/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

  return Object.fromEntries(
    Object.entries(captions).map(([key, value]) => {
      let next = scrub(value);
      if (!next.includes(install)) next = next ? `${next} ${install}` : `My agent-unwrapped recap. ${install}`;
      return [key, next];
    }),
  );
}