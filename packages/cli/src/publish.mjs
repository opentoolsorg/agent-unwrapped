import { randomUUID } from 'node:crypto';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { validatePublishedWrapped } from '@agent-unwrapped/shared';

/** @typedef {'local' | 'unlisted' | 'community'} PublishVisibility */

export const PUBLISH_VISIBILITIES = /** @type {const} */ (['local', 'unlisted', 'community']);

const CHOICE_HELP = `  1) Keep local only
  2) Create an unlisted link
  3) Publish to the community gallery`;

/**
 * Build a gallery-safe payload from the full local story. Never includes daily/monthly series or claudeExtras.
 */
export function storyToPublishedPayload(story, profile = {}) {
  if (story.private) {
    throw new Error('Publishing requires non-private stats. Re-run without --private or turn off anonymous mode.');
  }
  return validatePublishedWrapped({
    version: story.version,
    generatedAt: story.generatedAt,
    range: story.range,
    totals: story.totals,
    agents: story.agents,
    models: story.models,
    highlights: story.highlights,
    private: false,
    archetype: profile.archetype,
    displayName: profile.displayName,
    handle: profile.handle,
  });
}

/**
 * @param {string} answer
 * @returns {PublishVisibility | null}
 */
export function parsePublishChoice(answer) {
  const a = String(answer ?? '').trim().toLowerCase();
  if (!a || a === '1' || a === 'local' || a.startsWith('keep')) return 'local';
  if (a === '2' || a === 'unlisted' || a.startsWith('unlist')) return 'unlisted';
  if (a === '3' || a === 'community' || a.startsWith('comm') || a === 'publish') return 'community';
  return null;
}

/**
 * @param {string} value
 * @returns {PublishVisibility | null}
 */
export function parsePublishVisibilityFlag(value) {
  const v = String(value ?? '').trim().toLowerCase();
  if (!v || v === 'local') return 'local';
  if (v === 'unlisted') return 'unlisted';
  if (v === 'community') return 'community';
  return null;
}

export function publishChoicePrompt() {
  return `Share your Wrapped? Only aggregated stats and export media can leave this machine — never raw logs.\n${CHOICE_HELP}\nChoice [1]: `;
}

export function buildPublishBundle({ stats, visibility, id = randomUUID() }) {
  return {
    id,
    visibility,
    publishedAt: Date.now(),
    stats,
  };
}

/** HTTP body contains only validated publish stats — no local-only fields. */
export function publishUploadBody(bundle) {
  return {
    id: bundle.id,
    visibility: bundle.visibility,
    publishedAt: bundle.publishedAt,
    wrapped: bundle.stats,
  };
}

export function readPublishUrl(exportDir) {
  const path = join(exportDir, 'publish.json');
  if (!existsSync(path)) return null;
  try {
    const bundle = JSON.parse(readFileSync(path, 'utf8'));
    if (bundle.visibility === 'local') return null;
    const site = (process.env.AGENT_WRAPPED_SITE_URL || 'https://agent-wrapped.princepal.dev').replace(/\/$/, '');
    return bundle.url || (bundle.id ? `${site}/w/${bundle.id}` : null);
  } catch {
    return null;
  }
}

export function writePublishBundle(exportDir, bundle) {
  const path = join(exportDir, 'publish.json');
  writeFileSync(path, `${JSON.stringify(bundle, null, 2)}\n`, { mode: 0o600 });
  chmodSync(path, 0o600);
  return path;
}

/**
 * @param {ReturnType<typeof buildPublishBundle>} bundle
 * @param {{ fetch?: typeof fetch }} [deps]
 */
export async function uploadPublishedBundle(bundle, deps = {}) {
  const endpoint = process.env.AGENT_WRAPPED_PUBLISH_URL;
  if (!endpoint) {
    return { uploaded: false, reason: 'no_endpoint' };
  }
  const fetchFn = deps.fetch || globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    return { uploaded: false, reason: 'no_fetch' };
  }
  const response = await fetchFn(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(publishUploadBody(bundle)),
  });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`publish upload failed (${response.status})${text ? `: ${text.slice(0, 200)}` : ''}`);
  }
  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }
  const site = (process.env.AGENT_WRAPPED_SITE_URL || 'https://agent-wrapped.princepal.dev').replace(/\/$/, '');
  const url = payload.url || (bundle.visibility === 'local' ? null : `${site}/w/${bundle.id}`);
  return { uploaded: true, url, raw: payload };
}

function shareUrlLine(bundle, uploadResult) {
  if (bundle.visibility === 'local') return '  publish: kept local (publish.json)';
  if (uploadResult?.uploaded && uploadResult.url) return `  publish: ${bundle.visibility} → ${uploadResult.url}`;
  if (uploadResult?.reason === 'no_endpoint') {
    return `  publish: ${bundle.visibility} saved in publish.json (gallery upload not configured yet)`;
  }
  return `  publish: ${bundle.visibility} saved in publish.json`;
}

/**
 * After export, optionally prompt for local / unlisted / community publish.
 *
 * @param {object} params
 * @param {Record<string, unknown>} params.opts CLI options
 * @param {object} params.story canonical wrapped story
 * @param {string} params.exportDir export folder path
 * @param {(q: string) => Promise<string>} [params.ask]
 * @param {{ fetch?: typeof fetch }} [params.deps]
 * @returns {Promise<string>} lines to append to CLI output (leading newline) or empty string
 */
export async function maybePublishAfterExport({ opts, story, exportDir, ask, deps = {} }) {
  if (opts.noPublish) return '';
  if (!exportDir) return '';

  let visibility = opts.publish != null ? parsePublishVisibilityFlag(opts.publish) : null;
  if (opts.publish != null && !visibility) {
    throw new Error('--publish must be local, unlisted, or community');
  }

  const tty = process.stdin.isTTY && process.stdout.isTTY;
  if (!visibility) {
    if (opts.yes || !ask || !tty || process.env.CI) {
      visibility = 'local';
    } else {
      let choice = await ask(publishChoicePrompt());
      visibility = parsePublishChoice(choice);
      while (!visibility) {
        choice = await ask(`Enter 1, 2, or 3.\n${CHOICE_HELP}\nChoice: `);
        visibility = parsePublishChoice(choice);
      }
    }
  }

  let stats;
  try {
    stats = storyToPublishedPayload(story);
  } catch (error) {
    return `\n  publish skipped: ${error.message}`;
  }

  const bundle = buildPublishBundle({ stats, visibility });
  writePublishBundle(exportDir, bundle);

  if (visibility === 'local') {
    return `\n${shareUrlLine(bundle, null)}`;
  }

  try {
    const uploadResult = await uploadPublishedBundle(bundle, deps);
    return `\n${shareUrlLine(bundle, uploadResult)}`;
  } catch (error) {
    return `\n  publish bundle saved locally; upload failed: ${error.message}`;
  }
}