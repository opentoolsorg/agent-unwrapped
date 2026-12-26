-- Agent Wrapped — D1 schema (community publishing)
-- Canonical snapshot for review. Apply via migrations/ (see migrations/README.md).

PRAGMA foreign_keys = ON;

-- GitHub-authenticated publishers (Phase 4 OAuth).
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  github_user_id INTEGER NOT NULL UNIQUE,
  github_login TEXT NOT NULL COLLATE NOCASE UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  profile_url TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_github_login ON users (github_login);

-- Public or unlisted Wrapped at /w/:id. payload_json matches @agent-unwrapped/shared publishedWrappedSchema.
CREATE TABLE IF NOT EXISTS wrapped_publications (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK (visibility IN ('public', 'unlisted')),
  moderation_status TEXT NOT NULL DEFAULT 'active' CHECK (moderation_status IN ('active', 'hidden', 'removed')),
  wrapped_version INTEGER NOT NULL,
  generated_at INTEGER NOT NULL,
  display_name TEXT,
  github_login TEXT,
  archetype TEXT,
  period_days INTEGER,
  totals_tokens INTEGER NOT NULL,
  totals_cost REAL NOT NULL,
  totals_sessions INTEGER NOT NULL,
  totals_active_days INTEGER NOT NULL,
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  published_at INTEGER,
  deleted_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_wrapped_publications_user_id ON wrapped_publications (user_id);

CREATE INDEX IF NOT EXISTS idx_wrapped_publications_gallery
  ON wrapped_publications (visibility, published_at DESC)
  WHERE moderation_status = 'active' AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_wrapped_publications_generated_at ON wrapped_publications (generated_at DESC);

-- R2 object pointers for approved rendered media (story, video, card, OG, etc.).
CREATE TABLE IF NOT EXISTS wrapped_media_refs (
  id TEXT PRIMARY KEY NOT NULL,
  wrapped_publication_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN (
    'story_html',
    'video_mp4',
    'card_png',
    'captions_txt',
    'og_image',
    'slides_zip'
  )),
  r2_bucket TEXT NOT NULL DEFAULT 'agent-wrapped-media',
  r2_object_key TEXT NOT NULL,
  content_type TEXT,
  byte_size INTEGER,
  sha256_hex TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE (wrapped_publication_id, kind),
  FOREIGN KEY (wrapped_publication_id) REFERENCES wrapped_publications (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_wrapped_media_refs_publication
  ON wrapped_media_refs (wrapped_publication_id);