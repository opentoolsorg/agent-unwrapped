-- Migration: public leaderboard entries sent by the CLI. These have no GitHub account.

CREATE TABLE IF NOT EXISTS leaderboard_entries (
  id TEXT PRIMARY KEY NOT NULL,
  owner_token_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  tokens INTEGER NOT NULL,
  cost REAL NOT NULL,
  sessions INTEGER NOT NULL,
  active_days INTEGER NOT NULL,
  days INTEGER NOT NULL,
  archetype TEXT NOT NULL,
  agents_json TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_entries_rank
  ON leaderboard_entries (tokens DESC, created_at)
  WHERE hidden = 0;
