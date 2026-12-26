# Agent Wrapped architecture

Local-first npm monorepo. Raw prompts, transcripts, code, and repository content are never uploaded.

## Package layout

| Package | Role |
| --- | --- |
| `@agent-unwrapped/cli` | `npx agent-unwrapped` entry, prompts, export folder, terminal summary |
| `@agent-unwrapped/core` | ccusage normalization, date/period windows, deterministic demo story |
| `@agent-unwrapped/collectors` | `ccusage` subprocess + Claude Code JSONL extras |
| `@agent-unwrapped/story` | Self-contained `story.html` renderer |
| `@agent-unwrapped/shared` | Zod schema, `WRAPPED_VERSION`, publish-safe contract types |
| `@agent-unwrapped/design` | Shared color, typography, and motion tokens |
| `@agent-unwrapped/video` | Remotion MP4 export (portrait + feed); optional dep, lazy-loaded from CLI |

Planned but out of scope for this foundation PR: `apps/web` (gallery site), `skills/agent-unwrapped/`, `tests/` at repo root.

Legacy `lib/*.mjs` files re-export workspace packages so existing imports keep working.

## Data flow

1. `@agent-unwrapped/collectors` runs `ccusage` with JSON output and disabled telemetry.
2. `@agent-unwrapped/core` converts daily/monthly/session sections into one canonical Wrapped model (`WRAPPED_VERSION` from `@agent-unwrapped/shared`).
3. Collectors optionally scan Claude Code JSONL logs for behavioral details ccusage does not expose.
4. `@agent-unwrapped/story` injects escaped JSON into `packages/story/template/story.html`.
5. `bin/agent-unwrapped.mjs` writes/opens HTML, prints a terminal summary, and can emit normalized JSON.

## Canonical model

See `@agent-unwrapped/shared` (`wrappedModelSchema` / `validateWrappedModel`). Numbers are deterministic; never use an LLM to calculate usage.

Publishing to the community gallery will use `publishedWrappedSchema` / `validatePublishedWrapped` (aggregated headline fields, `private: false`).

## Development

```bash
npm ci
npm run build   # workspace sanity scripts
npm test
node bin/agent-unwrapped.mjs --demo --no-open
```

Fixtures live under `fixtures/` (synthetic data only).