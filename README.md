# agent-unwrapped

Your AI coding agents, unwrapped: a local-first Wrapped for Claude Code, Codex, OpenCode, and every local source supported by [ccusage](https://github.com/ccusage/ccusage).

```sh
npx agent-unwrapped
```

It reads usage data already on your machine, calculates deterministic statistics locally, and writes a self-contained animated HTML story. Raw prompts, transcripts, code, and repository contents are never uploaded.

## Usage

```sh
npx agent-unwrapped              # interactive story
npx agent-unwrapped --yes        # non-interactive defaults
npx agent-unwrapped --demo       # preview with made-up data
npx agent-unwrapped --json       # normalized JSON only
npx agent-unwrapped --private    # hide project and file names
npx agent-unwrapped --days 365   # limit the time window
npx agent-unwrapped --export     # story.html, post.txt, card and slide images
```

Supported agent usage comes from ccusage, including Claude Code, Codex, OpenCode, Amp, Cline, Goose, Copilot CLI, Gemini CLI, Antigravity, Kimi, Qwen, Kilo, Grok, and more. Claude Code gets an additional local behavioral layer: active time, parallel sessions, catchphrase, tools, edited lines, files, projects, and headless runs.

## Privacy

- No account. Nothing is uploaded unless you say yes to the public leaderboard.
- The leaderboard gets only your chosen name, tokens, estimated cost, sessions, active days, period length, agent names with tokens, and archetype.
- Remove your entry at any time with `npx agent-unwrapped --leave-leaderboard`.
- Telemetry is disabled for the ccusage subprocess.
- The HTML story is self-contained and uses system fonts.
- Project/file names can be hidden with `--private`.
- Prompt text is never written into the output. At most, a short privacy-filtered repeated catchphrase is included.

## Agent use

Agents can read [`skill.md`](./skill.md) or [`llms.txt`](./llms.txt). The recommended prompt is:

```text
Make my agent-unwrapped. Read https://github.com/opentoolsorg/agent-unwrapped/skill.md and follow it.
```

## Development

```sh
npm ci
npm test
node bin/agent-unwrapped.mjs --demo --no-open
```

MIT licensed. See `NOTICE` for upstream attribution.
