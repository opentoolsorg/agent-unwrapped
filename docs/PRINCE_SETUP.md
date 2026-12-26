# Prince setup — Agent Wrapped infrastructure

Manual steps only Prince should perform (agents do not create these resources).

## Cloudflare (Phase 3–4)

- [ ] **Worker** — deploy `apps/web` to `agent-wrapped.princepal.dev` (DNS + route)
- [ ] **D1** — database for published wraps and profiles (Phase 4, separate thread)
- [ ] **R2** — bucket for rendered media uploads (Phase 4, separate thread)

## GitHub OAuth App (Phase 4 browser login)

Create at: [GitHub → Settings → Developer settings → OAuth Apps → New OAuth App](https://github.com/settings/applications/new)

| Field | Value |
| --- | --- |
| **Application name** | `Agent Wrapped` (or your org name) |
| **Homepage URL** | `https://agent-wrapped.princepal.dev` |
| **Authorization callback URL** | `https://agent-wrapped.princepal.dev/auth/github/callback` |

For local testing, either:

- Add a **second** OAuth App with callback `http://localhost:8787/auth/github/callback`, or  
- Use one app and temporarily change the callback URL while running `wrangler dev`.

Recommended settings:

- **Enable Device Flow** — **No** (browser redirect flow only)
- **Request user authorization (OAuth) during sign-up** — optional; default is fine

After creating the app, copy:

| GitHub shows | Worker secret / var |
| --- | --- |
| **Client ID** | `GITHUB_CLIENT_ID` (`wrangler secret put`) |
| **Client secret** (generate) | `GITHUB_CLIENT_SECRET` (`wrangler secret put`) |

Generate a session signing secret (≥ 32 characters):

```bash
openssl rand -base64 32
```

Store as `AUTH_SECRET` (`wrangler secret put`).

Set public origin (plain var in `apps/web/wrangler.toml` or dashboard):

| Var | Example |
| --- | --- |
| `AUTH_BASE_URL` | `https://agent-wrapped.princepal.dev` |
| `AUTH_BASE_URL` (local) | `http://localhost:8787` |

### Wrangler commands (production)

From `apps/web`:

```bash
wrangler secret put GITHUB_CLIENT_ID
wrangler secret put GITHUB_CLIENT_SECRET
wrangler secret put AUTH_SECRET
```

Local: copy `apps/web/.dev.vars.example` → `apps/web/.dev.vars` and fill values.

### Verify login

1. Deploy or run `wrangler dev` with secrets set.
2. Open `https://agent-wrapped.princepal.dev/auth/github` (or local equivalent).
3. Approve GitHub → you should land on `/dashboard` (or `returnTo` query param).
4. `GET /auth/session` should return `{ "authenticated": true, "user": { "login": "..." } }`.

Until secrets are set, `/auth/github` returns **503** `auth_not_configured` (expected).

## Remotion license (Phase 2)

See `internal/remotion-license.md` in the project store for the commercial license decision.