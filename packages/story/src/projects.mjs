/** @typedef {{ name: string, edits: number, tokens?: number }} ProjectRow */

/**
 * Strip filesystem paths so only a safe display label is shown (never an absolute path).
 * @param {unknown} name
 */
export function sanitizeProjectName(name) {
  const raw = String(name ?? '').trim();
  if (!raw) return 'unknown';
  if (/^[a-zA-Z]:[\\/]/.test(raw) || raw.includes('\\')) {
    const parts = raw.split(/[/\\]/).filter(Boolean);
    return parts[parts.length - 1] || 'unknown';
  }
  if (raw.startsWith('/')) {
    const parts = raw.split('/').filter(Boolean);
    return parts[parts.length - 1] || 'unknown';
  }
  return raw;
}

/**
 * @param {{ private?: boolean, claudeExtras?: { projects?: ProjectRow[], projectCount?: number } }} story
 * @returns {{ count: number, top: ProjectRow[], more: number, maxEdits: number } | null}
 */
export function prepareProjectsSection(story) {
  const extras = story?.claudeExtras;
  if (!extras) return null;

  const listed = Array.isArray(extras.projects) ? extras.projects : [];
  const count = Number.isFinite(extras.projectCount) ? extras.projectCount : listed.length;
  if (!count && !listed.length) return null;

  const top = listed
    .map((p) => ({
      name: sanitizeProjectName(p?.name),
      edits: Number(p?.edits) || 0,
      tokens: Number(p?.tokens) || 0,
    }))
    .filter((p) => p.edits > 0 || p.tokens > 0 || p.name !== 'unknown')
    .slice(0, 5);

  if (!top.length && count > 0) {
    return { count, top: [], more: Math.max(0, count), maxEdits: 1 };
  }

  const maxEdits = Math.max(1, ...top.map((p) => p.edits));
  const shown = top.length;
  const more = Math.max(0, count - shown);

  return { count: count || shown, top, more, maxEdits };
}

/** Build the inner HTML for the projects slide (browser). */
export function projectsSlideInner(data, { esc, whole, compact, meter }) {
  const { count, top, more, maxEdits } = data;
  const maxTokens = Math.max(...top.map((p) => p.tokens));
  const rows = top.map((p) => ({
    label: esc(p.name),
    value: p.tokens ? `${compact(p.tokens)} tokens` : `${whole(p.edits)} edits`,
    note: p.tokens && p.edits ? `${whole(p.edits)} file edits` : '',
    share: maxTokens ? p.tokens / maxTokens : p.edits / maxEdits,
  }));
  const moreLine = more > 0 ? `<div class="muted">+ ${whole(more)} more ${more === 1 ? 'project' : 'projects'}</div>` : '';
  return `<div class="kicker">where your work went</div><div class="big">${whole(count)} ${count === 1 ? 'project' : 'projects'}</div>${meter(rows)}${moreLine}`;
}
