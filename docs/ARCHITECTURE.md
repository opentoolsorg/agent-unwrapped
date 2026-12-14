# agent-unwrapped architecture

Local-first CLI. It never uploads prompts, transcripts, code, or repository content.

## Data flow

1. `lib/ccusage.mjs` runs the `ccusage` dependency as a subprocess with JSON output and disabled telemetry.
2. `lib/normalize.mjs` converts ccusage daily/monthly/session sections into one canonical Wrapped model.
3. `lib/claude-extras.mjs` optionally scans Claude Code JSONL logs for behavioral details ccusage does not expose: active time, parallel sessions, catchphrase, tools, files, projects, lines changed, and headless runs.
4. `lib/render.mjs` injects escaped JSON into `template/story.html`.
5. `bin/agent-unwrapped.mjs` writes/opens the HTML story, prints a terminal summary, and can emit normalized JSON.

## Canonical model

```js
{
  version: 1,
  generatedAt: number,
  private: boolean,
  range: { first: number|null, last: number|null, days: number },
  totals: {
    tokens: number, inputTokens: number, outputTokens: number,
    cacheCreationTokens: number, cacheReadTokens: number,
    cost: number, sessions: number, activeDays: number
  },
  agents: [{ id, tokens, cost, sessions, models, share }],
  models: [{ name, tokens, cost, agents }],
  daily: [{ date, tokens, cost, agents }],
  monthly: [{ month, tokens, cost }],
  highlights: { peakDay, peakMonth, topAgent, topModel, cacheShare },
  claudeExtras: null | {
    hours, sessionHours, parallel, peakParallel, streak,
    prompts, promptWords, claudeWords, catchphrase,
    tools, commands, linesAdded, linesRemoved, files, projects,
    subagents, headless, interrupts, rejections
  }
}
```

All numbers must be deterministic. Never use an LLM to calculate usage.
