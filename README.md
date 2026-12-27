# agent-unwrapped

Turn your AI coding history into an animated recap. See how you used Claude Code, Codex, OpenCode, and other coding agents, from your busiest days to your most-used models and estimated spend.

[Explore the public leaderboard](https://agent-wrapped.princepal.dev/explore) · [princepal9120 on GitHub](https://github.com/princepal9120)

## Quick start

With Node.js 20 or later, run the CLI to generate and open a self-contained `agent-unwrapped.html` recap from the usage logs on your machine.

```sh
npx agent-unwrapped
```

Try a recap with sample data before using your own logs.

```sh
npx agent-unwrapped --demo
```

## What’s in your recap

- **Usage across agents.** See tokens, estimated cost, sessions, active days, and model usage across the agents you use.
- **A closer look at Claude Code.** See active time, parallel sessions, tools, edits, projects, files, headless runs, and a privacy-filtered catchphrase when one is available.
- **An animated story you can keep.** Open the standalone HTML recap offline, or export ready-to-post text and images.

Usage data comes from [ccusage](https://github.com/ccusage/ccusage), which supports Claude Code, Codex, OpenCode, Amp, Cline, Goose, Copilot CLI, Gemini CLI, Antigravity, Kimi, Qwen, Kilo, Grok, and more.

## Usage

| Command | What it does |
| --- | --- |
| `npx agent-unwrapped --days 30` | Recap the past 30 days |
| `npx agent-unwrapped --monthly` | Recap the current calendar month |
| `npx agent-unwrapped --yearly` | Recap the current calendar year |
| `npx agent-unwrapped --private --no-publish` | Hide project and file names and skip sharing prompts |
| `npx agent-unwrapped --export` | Export the HTML story and post text, plus card and slide images when Chrome or Chromium is available |
| `npx agent-unwrapped --json` | Print normalized usage data as JSON |
| `npx agent-unwrapped --yes` | Use defaults without prompting |
| `npx agent-unwrapped --help` | Show all CLI options |

## Privacy and sharing

The recap is generated locally without an account. Raw prompts, transcripts, code, and repository contents stay on your machine. The story may include a short, privacy-filtered repeated catchphrase. The CLI disables telemetry for the ccusage subprocess.

The CLI asks if you want to join the public leaderboard. **Yes** is preselected, but nothing is sent until you confirm and enter a name. Use `--no-publish` to skip the question. If you join, your entry displays your chosen name, token counts, estimated cost, sessions, active days, recap period length, per-agent token counts, and archetype. Remove your entry from the machine where you joined with:

```sh
npx agent-unwrapped --leave-leaderboard
```

## Use with a coding agent

Give your coding agent this prompt:

```text
Make my agent-unwrapped recap. Read https://github.com/princepal9120/agent-unwrapped/blob/HEAD/skill.md and follow its instructions.
```

The repository also provides [`llms.txt`](./llms.txt).

## Development

```sh
npm ci
npm test
node bin/agent-unwrapped.mjs --demo --no-open
```

See the [architecture overview](./docs/ARCHITECTURE.md) for the repository layout.

[MIT License](./LICENSE) · [Upstream attribution](./NOTICE)
