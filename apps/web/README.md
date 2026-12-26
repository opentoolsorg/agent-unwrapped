# `@agent-unwrapped/web`

TanStack Start site for Agent Wrapped (gallery, profiles, dashboard). Full app scaffold lands in Phase 3; this package currently includes **dashboard** routes and **moderation** server stubs for Phase 4.

## Owned surfaces (this branch)

- `src/routes/dashboard/**` — manage published Wrappings (unpublish, delete, abuse report UI stubs)
- `src/server/moderation/**` — unpublish, permanent delete, abuse report handlers (stub store until D1/R2)

## Local development

Wire up by the P3-1 TanStack Start + Wrangler scaffold, then:

```bash
npm run typecheck --workspace=@agent-unwrapped/web
npm run typecheck:routes --workspace=@agent-unwrapped/web   # after P3-1 codegen
```