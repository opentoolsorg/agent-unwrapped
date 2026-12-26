# Team Wrapped (design scaffold)

Phase 5 growth feature: combine **multiple developers’** local Agent Wrapped outputs into one **team-level** narrative—without uploading prompts, transcripts, or repository content.

This document and `packages/core/src/team.mjs` are **scaffold-only**. There is no CLI flag, HTML template, or gallery page yet.

## Goals

- Celebrate **multi-agent, multi-person** shipping: who contributed, which agents the team leaned on, and team-wide model usage.
- Stay **local-first**: aggregation runs on machines that already hold member Wrapped JSON; only explicitly approved publish payloads may later sync to the gallery (same rules as individual Wrapped).
- Reuse the **individual Wrapped contract** (`WRAPPED_VERSION` / `validateWrappedModel`) as the per-member input—no second collector pipeline.

## Non-goals (this PR)

- GitHub org sync, OAuth team membership, or server-side merges.
- Team story HTML, Remotion scenes, or `npx agent-unwrapped --team` UX.
- `publishedWrappedSchema` extensions for teams (follow-up once gallery requirements are fixed).

## Input contract

Each member supplies:

| Field | Required | Notes |
| --- | --- | --- |
| `id` | yes | Opaque stable id (slug or UUID)—not an email by default. |
| `wrapped` | yes | Full local model from core + collectors; validated with `validateWrappedModel`. |
| `displayName` | no | Shown only when the team admin opts in. |
| `handle` | no | Public gallery handle when publishing is enabled later. |
| `archetype` | no | Copied from individual Wrapped archetype when present. |

Future ingest modes (not implemented):

1. **Manifest file** — JSON list of paths to member `wrapped.json` files on disk.
2. **Published subset** — gallery-safe fields only, for public team pages.
3. **CI artifact** — one Wrapped JSON per engineer from scheduled local runs.

## Output contract (`TeamWrappedModel`)

Produced by `aggregateTeamWrapped()` in `@agent-unwrapped/core` (module `team.mjs` until package exports are wired).

| Area | Contents |
| --- | --- |
| `version` | `TEAM_WRAPPED_VERSION` (currently `1`), independent of individual `WRAPPED_VERSION`. |
| `scaffold` | Always `true` until the renderer and CLI land. |
| `team` | `id`, `name`, optional `slug`, `memberCount`. |
| `range` | Union of member date ranges. |
| `totals` | Summed tokens, cost, sessions, active days; `membersIncluded`. |
| `members` | Per-member totals, share of team tokens, per-member agent breakdown. |
| `agents` / `models` | Team-wide rollups sorted by tokens. |
| `highlights` | `topMember`, `topAgent`, `topModel`, `peakDay` (sum of daily series). |
| `sections` | Ordered story sections (`TEAM_WRAPPED_SECTIONS`). |

Aggregation is **deterministic** (sums and sorts only)—never use an LLM to compute stats.

## Story sections

`TEAM_WRAPPED_SECTIONS` defines the default slide order for interactive HTML and a future cinematic cut:

1. **intro** — Team name; no absolute paths.
2. **roster** — Member count; names only when allowed.
3. **totals** — Combined headline numbers.
4. **agents** — Multi-agent share (team differentiator vs single-agent Wrapped products).
5. **models** — Team model leaderboard.
6. **members-ranking** — MVP bars with visibility thresholds for small contributors.
7. **highlights** — Peak day and tops.
8. **share-card** — README badge hook (pairs with P5-3).
9. **cta** — Install CLI / invite teammates.

## Privacy and publishing

- Default team demo uses **synthetic** `demoTeamWrapped()` data.
- Real names, handles, and project titles require the same **explicit consent** flow as individual Wrapped (see product plan onboarding).
- Publishing a team Wrapped to the gallery must expose only fields approved per member; unpublish/delete must cascade per member opt-out (Phase 4 moderation thread).

## Development snippets

```bash
# After package export for ./team is added to packages/core/package.json:
node -e "
  import { demoTeamWrapped } from '@agent-unwrapped/core/team';
  console.log(JSON.stringify(demoTeamWrapped(), null, 2));
"
```

Until exports land, import directly:

```js
import { demoTeamWrapped, aggregateTeamWrapped } from '../packages/core/src/team.mjs';
```

## Follow-up wiring

| Owner thread | Work |
| --- | --- |
| Core integration | Export `./team` from `packages/core/package.json` and `src/index.mjs`. |
| Story | `packages/story` template section components for `TEAM_WRAPPED_SECTIONS`. |
| CLI | `--team-manifest`, output `team-story.html` + optional team share card. |
| Web gallery | `/t/<team-slug>` route; D1 entity linked to published member ids. |
| Video | Team storyboard variant after individual scenes stabilize (Phase 2). |

## Related

- Individual model: `docs/ARCHITECTURE.md`, `@agent-unwrapped/shared` schemas.
- Roadmap: Phase 5 in project plan (Team Wrapped alongside period compare and badges).