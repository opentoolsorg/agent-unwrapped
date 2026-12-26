---
name: agent-unwrapped
description: Create a local-first Wrapped story for Claude Code, Codex, OpenCode, and other AI coding agents. Ask the user about privacy, projects, and video preferences before generating; never silently enable private mode.
---

# agent-unwrapped

**Canonical instructions:** https://agent-wrapped.princepal.dev/skill.md

Create a local AI coding-agent Wrapped for the user.

## Recommended user prompt

```text
Make my Agent Wrapped. Read https://agent-wrapped.princepal.dev/skill.md and follow it. Ask me about privacy, projects and video preferences before generating.
```

## Hard rules for coding agents

1. **Ask first.** Do not run a real (non-demo) generation until you have asked the user about **privacy**, **projects**, and **outputs** (story, share assets, and video preferences).
2. **Never silently enable private mode.** Do not pass `--private` unless the user **explicitly** chooses to hide project and file names. If they are unsure, ask again — do **not** default to `--private` or assume anonymity.
3. **Local-first.** Do not upload raw prompts, transcripts, code, diffs, repository contents, or agent logs.
4. **Demo when useful.** Offer `--demo` when they want a preview without reading local logs.

## What to ask (before generating)

Collect answers in the chat, then build the CLI command.

- **Preview or real data?** Demo (`--demo`) vs Wrapped from local usage data.
- **Time period?** All time, this year, last 30 days, last 7 days, or custom → map to `--days <n>` when limiting.
- **Project names (privacy)?** (1) Show real project names, (2) let me choose which projects matter, or (3) keep everything anonymous.
  - Real names: run **without** `--private`.
  - Anonymous: add `--private` **only** after they clearly pick option (3).
  - Choose projects: confirm inclusion in chat; use `--private` only if they still want anonymous labels in the output.
- **Catchphrase?** Preview it in the story or hide it — confirm before generating.
- **What to generate?** Interactive HTML story, cinematic video, share card, social captions.
  - Story: default CLI output.
  - Share card / slides: `--export` when Chrome or Chromium is available.
  - Video: cinematic MP4 is not in the current MVP — record portrait vs feed and music preferences for when video export ships; do not claim a video was created until the CLI supports it.
- **Publishing?** After files exist, ask before any public gallery upload; never publish with privacy settings they did not choose.

## Quick commands

Preview without touching local logs:

```sh
npx --yes agent-unwrapped --demo --yes
```

Real Wrapped (add flags only from the user’s answers):

```sh
npx --yes agent-unwrapped --yes
```

## What it does

The CLI reads usage data already present on the machine through ccusage, supports Claude Code, Codex, OpenCode, and many other agent CLIs, computes deterministic statistics locally, and writes a self-contained animated HTML story.

## Privacy contract

- Do not upload raw prompts, transcripts, code, diffs, repository contents, or agent logs.
- The CLI is local-first and disables ccusage telemetry.
- Output uses aggregate numbers and may include one short privacy-filtered repeated catchphrase, never full prompts.
- **`--private` is opt-in.** Use it only when the user explicitly wants project and file names hidden.

## Agent flow

1. Load this skill from https://agent-wrapped.princepal.dev/skill.md (or the repo root `skill.md`).
2. If preferences are missing, ask the questions above — at minimum **project-name privacy**, **time period**, and **what to generate**.
3. Demo path: `npx --yes agent-unwrapped --demo --yes` (add `--private` only if they explicitly want anonymous demo labels).
4. Real path: run with flags from their answers. **Never add `--private` by default or “to be safe.”**
5. Add `--export` when they want `story.html`, `post.txt`, `card.png`, and slide PNGs.
6. Open the HTML when possible, or report the exact file path (`--no-open` when automating).
7. Use `--json` only when they explicitly ask for structured data.

## Useful flags

- `--days 365` — limit the analysis window.
- `--private` — hide project and file names (**user must request this explicitly**).
- `--export [dir]` — write share-ready export assets when a browser is available.
- `--demo` — deterministic made-up data.
- `--out <file>` — choose the HTML output path.
- `--no-open` — do not open a browser.