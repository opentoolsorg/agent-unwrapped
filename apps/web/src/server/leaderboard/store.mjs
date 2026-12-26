const PUBLIC_COLUMNS = 'id, name, tokens, cost, sessions, active_days, days, archetype, agents_json, updated_at';

function toEntry(row) {
  return {
    id: row.id,
    name: row.name,
    tokens: row.tokens,
    cost: row.cost,
    sessions: row.sessions,
    activeDays: row.active_days,
    days: row.days,
    archetype: row.archetype,
    agents: JSON.parse(row.agents_json),
    updatedAt: row.updated_at,
  };
}

async function hashToken(token) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Creates or updates an entry. Returns false when the id belongs to another owner. */
export async function saveEntry(db, { id, ownerToken, entry }, now = Date.now()) {
  const result = await db
    .prepare(
      `INSERT INTO leaderboard_entries
         (id, owner_token_hash, name, tokens, cost, sessions, active_days, days, archetype, agents_json, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)
       ON CONFLICT (id) DO UPDATE SET
         name = excluded.name, tokens = excluded.tokens, cost = excluded.cost, sessions = excluded.sessions,
         active_days = excluded.active_days, days = excluded.days, archetype = excluded.archetype,
         agents_json = excluded.agents_json, updated_at = excluded.updated_at
       WHERE leaderboard_entries.owner_token_hash = excluded.owner_token_hash`,
    )
    .bind(
      id, await hashToken(ownerToken), entry.name, entry.tokens, entry.cost, entry.sessions,
      entry.activeDays, entry.days, entry.archetype, JSON.stringify(entry.agents), now,
    )
    .run();
  return result.meta.changes > 0;
}

export async function removeEntry(db, id, ownerToken) {
  const result = await db
    .prepare('DELETE FROM leaderboard_entries WHERE id = ?1 AND owner_token_hash = ?2')
    .bind(id, await hashToken(ownerToken))
    .run();
  return result.meta.changes > 0;
}

export async function getEntry(db, id) {
  const row = await db
    .prepare(`SELECT ${PUBLIC_COLUMNS} FROM leaderboard_entries WHERE id = ?1 AND hidden = 0`)
    .bind(id)
    .first();
  return row ? toEntry(row) : null;
}

export async function getLeaderboard(db, limit = 100) {
  const [rows, totals] = await Promise.all([
    db
      .prepare(`SELECT ${PUBLIC_COLUMNS} FROM leaderboard_entries WHERE hidden = 0 ORDER BY tokens DESC, created_at LIMIT ?1`)
      .bind(limit)
      .all(),
    db
      .prepare('SELECT COUNT(*) AS people, COALESCE(SUM(tokens), 0) AS tokens, COALESCE(SUM(cost), 0) AS cost FROM leaderboard_entries WHERE hidden = 0')
      .first(),
  ]);
  return { entries: rows.results.map(toEntry), totals };
}
