# @agent-unwrapped/web

Marketing site and community gallery for **Agent Wrapped** ([agent-wrapped.princepal.dev](https://agent-wrapped.princepal.dev)), built with [TanStack Start](https://tanstack.com/start) and target deploy on Cloudflare Workers. Phase 3 scaffold only — routes are placeholders; gallery and auth ship in later threads.

## Local development

From the repository root:

```bash
npm ci
npm run dev -w @agent-unwrapped/web
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build -w @agent-unwrapped/web
```

CI runs `npm run build` at the root, which includes this workspace when present.

## Hosting options (config only — no deploy in this repo)

### Cloudflare Workers (planned primary)

- `wrangler.toml` is a **stub** (human-readable; not read directly by `@cloudflare/vite-plugin` v2).
- `cloudflare.config.ts` mirrors the stub for the Vite plugin and Worker entry `@tanstack/react-start/server-entry`.
- `vite.config.ts` includes `@cloudflare/vite-plugin` for SSR builds.
- **Do not** run `wrangler deploy` or create D1/R2 from agents — Prince approves and provisions cloud resources.

### GitHub Pages (optional static fallback)

To serve static HTML instead of Workers, enable TanStack Start [static prerendering](https://tanstack.com/start/latest/docs/framework/react/guide/static-prerendering) in `vite.config.ts` (`prerender.enabled: true`), build, then publish the generated client assets with a Pages workflow. Use a `base` path in Vite if the site is not served from the domain root.

## Prince setup checklist (`princepal9120`)

Complete these **outside** automated agent work. Agents must not create or bind production cloud resources.

- [ ] **DNS** — `agent-wrapped.princepal.dev` → Cloudflare (or Pages) as chosen
- [ ] **Cloudflare Worker** — Create worker `agent-wrapped-web` (name matches `wrangler.toml`); attach custom domain after Phase 4 code lands
- [ ] **Cloudflare D1** — Database for published Wrapped metadata (Phase 4; migrations local-only until approved)
- [ ] **Cloudflare R2** — Bucket for rendered `story.html`, MP4, cards (Phase 4)
- [ ] **Wrangler secrets** — GitHub OAuth client id/secret, session encryption, any API tokens
- [ ] **GitHub OAuth app** — Callback URL(s) for production and staging; restrict to org/users as needed
- [ ] **GitHub repo** — Pages workflow (if used) with environment secrets; no deploy keys in repo
- [ ] **Remotion license** — Confirm commercial terms if org exceeds free tier (video is local CLI, not Worker)

Until the checklist is done, use **fixture data only** in the web app and keep publishing flows disabled.

## Placeholder routes (P3-1)

| Path | Notes |
| --- | --- |
| `/` | Landing (P3-2) |
| `/explore` | Gallery grid (P3-5) |
| `/docs` | Install docs (P3-3) |
| `/skill.md` | Agent instructions (P3-4) |
| `/privacy` | Policy |
| `/archetypes` | Community stats (Phase 5) |
| `/dashboard` | Manage published stories (Phase 4) |
| `/u/:user` | Profile |
| `/w/:id` | Shareable Wrapped page |

## Related packages

Shared contracts and design tokens live in `@agent-unwrapped/shared` and `@agent-unwrapped/design` (wire-up in later phases). Demo Wrapped JSON remains under repo `fixtures/`.