# D1 migrations (Agent Wrapped web)

Schema for **users**, **wrapped_publications**, and **wrapped_media_refs** (R2 pointers). Full DDL snapshot: [`../schema.sql`](../schema.sql).

## Prince must create the Cloudflare D1 database

Per project plan, **agents do not create production Cloudflare resources**. `@princepal9120` creates and owns:

1. **D1** — community metadata for `agent-wrapped.princepal.dev`
2. (Separate threads) R2, Worker deploy, DNS

### Steps for Prince (one-time)

From `apps/web` after this PR is merged:

```bash
cd apps/web
npx wrangler d1 create agent-wrapped
```

Copy the returned `database_id` into [`../wrangler.toml`](../wrangler.toml) (`database_id` under `[[d1_databases]]`). Optionally create a preview DB and set `preview_database_id` for `wrangler dev --remote`.

Apply migrations to the **remote** database only when ready (not done by agents):

```bash
npx wrangler d1 migrations apply agent-wrapped --remote
```

Until `database_id` is set, remote apply and deploy against real D1 will fail by design.

## Local development only (agents / contributors)

Use **local** D1 storage only. Do **not** run `--remote` against Prince's account unless he runs it.

```bash
cd apps/web
npx wrangler d1 migrations apply agent-wrapped --local
```

Inspect local schema:

```bash
npx wrangler d1 execute agent-wrapped --local --command "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
```

## Tables

| Table | Purpose |
| --- | --- |
| `users` | GitHub OAuth identity (`github_user_id`, `github_login`, profile fields). |
| `wrapped_publications` | One shareable Wrapped (`/w/:id`): visibility, moderation, headline totals, `payload_json` (`publishedWrappedSchema` from `@agent-unwrapped/shared`). |
| `wrapped_media_refs` | Approved artifacts in R2 (`kind`, `r2_object_key`, optional `sha256_hex`). |

Unix timestamps (`INTEGER`) are milliseconds since epoch unless noted in application code.