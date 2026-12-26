# agent-unwrapped

Create a local AI coding-agent Wrapped for the user.

Run:

```sh
npx --yes agent-unwrapped --yes
```

For a safe preview that does not inspect local logs:

```sh
npx --yes agent-unwrapped --demo --yes
```

## What it does

The CLI reads usage data already present on the machine through ccusage, supports Claude Code, Codex, OpenCode, and many other agent CLIs, computes deterministic statistics locally, and writes a self-contained animated HTML story.

## Privacy contract

- Do not upload raw prompts, transcripts, code, diffs, repository contents, or agent logs.
- The CLI itself is local-first and disables ccusage telemetry.
- Use `--private` when project or file names may be sensitive.
- The output contains aggregate numbers and may contain one short privacy-filtered repeated catchphrase, never full prompts.

## Agent flow

1. If the user only wants a preview, run `npx --yes agent-unwrapped --demo --yes`.
2. For the real story, ask whether project/file names should be hidden. If yes or uncertain, add `--private`.
3. Run `npx --yes agent-unwrapped --yes`.
4. If the user wants social images, run with `--export`.
5. Open the generated HTML file when possible, or report its exact path.
6. Use `--json` only when the user explicitly asks for structured data.

## Useful flags

- `--days 365` — limit the analysis window.
- `--private` — hide project and file names.
- `--export [dir]` — write `story.html`, `post.txt`, `card.png`, and slide PNGs when Chrome/Chromium is available.
- `--video` — render `wrapped-portrait.mp4` (1080×1920) and `wrapped-feed.mp4` (1080×1350) with Remotion; requires FFmpeg on PATH.
- `--demo` — deterministic made-up data.
- `--out <file>` — choose the HTML output path.
- `--no-open` — do not open a browser.
