# OG image routes (`/api/og/*`)

Fixture-backed social preview images for Agent Wrapped share cards. Uses [`workers-og`](https://github.com/kvnang/workers-og) on Cloudflare Workers (add `"workers-og"` to `apps/web` dependencies in the web scaffold PR).

## Routes

| Path | Size | Purpose |
| --- | --- | --- |
| `GET /api/og/demo` | 1200×630 | Site-wide default OG image |
| `GET /api/og/w/:id` | 1200×630 | `og:image` for `/w/:id` pages |
| `GET /api/og/card/:id` | 1080×1350 | Portrait share card download |
| `GET /api/og/` | JSON | Fixture catalog + URLs |

## Fixtures

Ids align with gallery fixtures (`demo`, `ccusage-sample`). Add entries in `_lib/fixtures.ts` when new gallery fixtures land.

## Page integration

```html
<meta property="og:image" content="https://agent-wrapped.princepal.dev/api/og/w/demo" />
```

Use `_lib/render.ts` → `ogImageUrlForWrapped(origin, id)` when wiring `/w/:id` meta tags.