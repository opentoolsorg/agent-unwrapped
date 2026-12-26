# Fixtures

Synthetic usage samples for tests and local development. Never commit real agent logs, prompts, or credentials.

## Layout

| File | Purpose |
| --- | --- |
| `ccusage-report.json` | Normalized ccusage JSON for unit tests |
| `published-orchestrator.json` | Example **published** headline payload (gallery-safe fields only) with archetype |
| `badges/orchestrator-readme.md` | Copy-paste GitHub README badge examples |

## GitHub README badges

After you generate a Wrapped (or publish one), you can show your **archetype** on a repository README. Badges are optional and use only headline stats you approve for sharing—never raw logs.

### 1. Find your archetype

```bash
node bin/agent-unwrapped.mjs --demo --json --no-open | node -e "
  import { classifyArchetype } from '@agent-unwrapped/core/archetype';
  let s=''; process.stdin.on('data',d=>s+=d); process.stdin.on('end',()=>{
    const story=JSON.parse(s); const a=classifyArchetype(story);
    console.log(a.id, a.name);
  });"
```

For the synthetic demo fixture in this folder, the matching published record is `published-orchestrator.json` (`The Orchestrator`).

### 2. Add markdown to your README

Use the helper (same URLs the website will serve once deployed):

```js
import { classifyArchetype, archetypeReadmeBadgeMarkdown } from '@agent-unwrapped/core/archetype';
import { readFileSync } from 'node:fs';

const story = JSON.parse(readFileSync('fixtures/published-orchestrator.json', 'utf8'));
const archetype = classifyArchetype(story);
console.log(archetypeReadmeBadgeMarkdown(archetype, {
  wrappedUrl: 'https://agent-wrapped.princepal.dev/w/your-id',
}));
```

Example output (also saved under `fixtures/badges/`):

```markdown
[![Agent Wrapped: The Orchestrator](https://agent-wrapped.princepal.dev/badge/orchestrator.svg)](https://agent-wrapped.princepal.dev/w/your-id)
```

Replace `your-id` with your published Wrapped id, or link to `/archetypes#orchestrator` if you only want to explain the archetype.

### 3. Shields.io fallback (works today)

If the SVG endpoint is not live yet, use a static shields.io badge with the same label:

```markdown
[![Agent Wrapped: The Orchestrator](https://img.shields.io/badge/Agent%20Wrapped-The%20Orchestrator-e879f9?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHRleHQgeT0iMTIiPvCfkao8L3RleHQ+PC9zdmc+)](https://agent-wrapped.princepal.dev/archetypes#orchestrator)
```

### Badge rules

- Only add a badge if you are comfortable sharing the linked Wrapped (or archetype page).
- Do not embed tokens, costs, or project paths in badge URLs unless you published them intentionally.
- Community gallery stats on [agent-wrapped.princepal.dev/archetypes](https://agent-wrapped.princepal.dev/archetypes) use aggregated fixture data until real publish metrics exist.

See also: `fixtures/badges/orchestrator-readme.md` for ready-made snippets per archetype id.