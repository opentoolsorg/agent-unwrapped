/** @typedef {{ name: string, edits: number }} ProjectRow */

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
    }))
    .filter((p) => p.edits > 0 || p.name !== 'unknown')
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
export function projectsSlideInner(data, esc, whole, projectEditBars) {
  if (!data) return '';
  const { count, top, more, maxEdits } = data;
  const noun = count === 1 ? 'project' : 'projects';
  const rows = top.length
    ? `<div class="list stack">${top
        .map(
          (p, i) => `<div class="item" style="flex-direction:column;align-items:stretch;gap:8px">
<span class="row" style="justify-content:space-between;width:100%"><span>${i + 1}. ${esc(p.name)}</span><b class="num">${whole(p.edits)} edits</b></span>
${projectEditBars(p.edits, maxEdits)}
</div>`,
        )
        .join('')}</div>`
    : '';
  const moreLine =
    more > 0
      ? `<div class="muted">+ ${whole(more)} more ${more === 1 ? 'project' : 'projects'}</div>`
      : '';
  return `<div class="kicker">where your work went</div><div class="big">${whole(count)} <span class="cyan">${noun}</span></div><div class="quote">WHERE YOUR WORK WENT</div>${rows}${moreLine}`;
}

/**
 * @param {number} edits
 * @param {number} maxEdits
 */
export function projectEditBars(edits, maxEdits) {
  const width = Math.max(4, Math.round((edits / Math.max(1, maxEdits)) * 100));
  return `<div class="bar" aria-hidden="true"><span style="width:${width}%;background:var(--violet)"></span></div>`;
}