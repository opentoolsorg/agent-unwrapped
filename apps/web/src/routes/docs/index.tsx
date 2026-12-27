import { Link, createFileRoute } from '@tanstack/react-router'
import { Callout } from './-components/Callout'
import { CopyBlock } from './-components/CopyBlock'
import { Prose } from './-components/Prose'

export const Route = createFileRoute('/docs/')({
  head: () => ({
    meta: [
      { title: 'Docs · Agent Wrapped' },
      {
        name: 'description',
        content:
          'Install Agent Wrapped locally, understand what stays on your machine, and generate a shareable story without uploading raw agent logs.',
      },
    ],
  }),
  component: DocsIndexPage,
})

function DocsIndexPage() {
  return (
    <Prose>
      <h2>Local-first docs</h2>
      <p>
        Agent Wrapped reads usage data already on your computer, computes deterministic statistics
        locally, and writes a self-contained HTML story. Raw prompts, transcripts, source code, and
        repository contents are never uploaded by the CLI.
      </p>

      <Callout title="Start here" tone="positive">
        <p style={{ margin: 0 }}>
          Ready to generate? Jump to the{' '}
          <Link to="/docs/install">install guide</Link> or read{' '}
          <Link to="/docs/privacy">privacy &amp; local-first</Link> before you run anything on real
          data.
        </p>
      </Callout>

      <h3>Quick install</h3>
      <CopyBlock command="npx agent-unwrapped" />

      <p>
        Requires <strong>Node.js 20+</strong>. The first run inspects local agent usage through{' '}
        <a href="https://github.com/ccusage/ccusage" rel="noreferrer">
          ccusage
        </a>
        -compatible sources (Claude Code, Codex, OpenCode, and more).
      </p>

      <h3>What you will get</h3>
      <ul>
        <li>
          <code>story.html</code> — animated, offline-friendly Wrapped you can open in any browser
        </li>
        <li>
          Optional exports with <code>--export</code> — share card images, captions, and slide PNGs
          when Chrome/Chromium is available
        </li>
        <li>
          <code>--json</code> — normalized statistics only when you explicitly ask for structured
          output
        </li>
      </ul>

      <h3>Using a coding agent</h3>
      <p>
        Paste this into Cursor, Claude Code, Codex, or any agent that can run shell commands. The
        agent should read the skill file and <strong>ask you about privacy and project names</strong>{' '}
        before generating — never silently enable private mode or publish anything.
      </p>
      <CopyBlock command="Make my Agent Wrapped. Read https://agent-wrapped.princepal.dev/skill.md and follow it. Ask me about privacy, projects and video preferences before generating." />

      <p>
        Until the site route ships, the same instructions live in the repo:{' '}
        <a href="https://github.com/princepal9120/agent-unwrapped/blob/main/skill.md">
          github.com/princepal9120/agent-unwrapped/blob/main/skill.md
        </a>
        .
      </p>
    </Prose>
  )
}