# GitHub browser auth (Phase 4)

Server-only OAuth for **Agent Wrapped** on Cloudflare Workers + TanStack Start.

Prince configures a GitHub OAuth app and Worker secrets (`docs/PRINCE_SETUP.md`). This folder does **not** create the OAuth app.

## Routes to wire (P3 scaffold)

Mount these handlers on server routes (see TanStack Start `server.handlers`):

| Path | Method | Handler |
| --- | --- | --- |
| `/auth/github` | `GET` | `handleGitHubLogin(request, env)` |
| `/auth/github/callback` | `GET` | `handleGitHubCallback(request, env)` |
| `/auth/logout` | `POST` | `handleLogout(request)` |
| `/auth/session` | `GET` | `handleSessionJson(request, env)` |

Pass Cloudflare `env` bindings (or `process.env` in dev) as the second argument — keys: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `AUTH_SECRET`, `AUTH_BASE_URL`.

## Example (TanStack Start server route)

```ts
import { createFileRoute } from '@tanstack/react-router'
import { handleGitHubLogin } from '#/server/auth'

export const Route = createFileRoute('/auth/github')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        return handleGitHubLogin(request, process.env as Record<string, string>)
      },
    },
  },
})
```

Login link: `/auth/github?returnTo=/dashboard`

## Session

Signed HTTP-only cookie `__Host-au_session` (HMAC-SHA256 via `AUTH_SECRET`). No GitHub access token is stored in the cookie.