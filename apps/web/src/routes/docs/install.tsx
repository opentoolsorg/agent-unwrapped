import { Link, createFileRoute } from '@tanstack/react-router'
import { Callout } from './-components/Callout'
import { CopyBlock } from './-components/CopyBlock'
import { Prose } from './-components/Prose'

export const Route = createFileRoute('/docs/install')({
  head: () => ({
    meta: [
      { title: 'Install · Agent Wrapped Docs' },
      {
        name: 'description',
        content:
          'Install Agent Wrapped with npx, optional flags, monorepo development setup, and agent-assisted workflows.',
      },
    ],
  }),
  component: InstallDocsPage,
})

function InstallDocsPage() {
  return (
    <Prose>
      <h2>Install</h2>
      <p>
        Agent Wrapped ships as an npm CLI. You do not need an account, API key, or cloud upload step
        to generate your story.
      </p>

      <h3>Requirements</h3>
      <ul>
        <li>
          <strong>Node.js 20+</strong> (<code>node --version</code>)
        </li>
        <li>
          Local agent usage data on disk (read via ccusage-compatible collectors — Claude Code,
          Codex, OpenCode, Amp, Cline, and others)
        </li>
        <li>
          A modern browser to view <code>story.html</code> (the CLI can open it for you)
        </li>
      </ul>

      <h3>One-line install (recommended)</h3>
      <CopyBlock command="npx agent-unwrapped" />
      <p>
        <code>npx</code> downloads the package for the current run. Pin a version in CI or scripts
        with <code>npx agent-unwrapped@0.1.0</code> when you need reproducibility.
      </p>

      <Callout title="Try before you read local logs">
        <p style={{ margin: 0 }}>
          Use deterministic demo data to preview the experience without touching your machine:
        </p>
      </Callout>
      <CopyBlock command="npx agent-unwrapped --demo" />

      <h3>Common commands</h3>
      <table>
        <thead>
          <tr>
            <th>Command</th>
            <th>Purpose</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>npx agent-unwrapped</code>
            </td>
            <td>Interactive prompts, then opens your story</td>
          </tr>
          <tr>
            <td>
              <code>npx agent-unwrapped --yes</code>
            </td>
            <td>Non-interactive defaults (good for agents after preferences are confirmed)</td>
          </tr>
          <tr>
            <td>
              <code>npx agent-unwrapped --private</code>
            </td>
            <td>Hide project and file names in the output</td>
          </tr>
          <tr>
            <td>
              <code>npx agent-unwrapped --days 365</code>
            </td>
            <td>Limit the analysis window</td>
          </tr>
          <tr>
            <td>
              <code>npx agent-unwrapped --export</code>
            </td>
            <td>Write story, captions, card PNG, and slides (when Chromium is available)</td>
          </tr>
          <tr>
            <td>
              <code>npx agent-unwrapped --json</code>
            </td>
            <td>Print normalized JSON only — use when you explicitly want structured stats</td>
          </tr>
          <tr>
            <td>
              <code>npx agent-unwrapped --no-open</code>
            </td>
            <td>Skip launching a browser (agents should report the output path)</td>
          </tr>
        </tbody>
      </table>

      <h3>First run checklist</h3>
      <ol>
        <li>Confirm whether project or repo names may appear in the story. When unsure, add.</li>
        <li>
          Run <code>npx agent-unwrapped</code> (or <code>--yes</code> after preferences are set).
        </li>
        <li>Open the generated HTML file and review stats before sharing or publishing.</li>
        <li>
          Optional: run with <code>--export</code> for social images after you approve the content.
        </li>
      </ol>
      <p>
        See <Link to="/docs/privacy">Privacy &amp; local-first</Link> for what never leaves your
        machine and how <code>--private</code> works.
      </p>

      <h3>Agent-assisted install</h3>
      <p>
        Coding agents should read{' '}
        <a href="https://github.com/princepal9120/agent-unwrapped/blob/main/skill.md">skill.md</a>{' '}
        and follow the privacy contract: ask whether names should be hidden, prefer{' '}
        <code>--demo</code> for previews, and never upload raw logs.
      </p>
      <CopyBlock command="npx --yes agent-unwrapped --yes" label="Copy agent run" />

      <h3>Develop from source</h3>
      <p>Contributors work inside the Agent Wrapped monorepo:</p>
      <CopyBlock command={`git clone https://github.com/princepal9120/agent-unwrapped.git
cd agent-unwrapped
npm ci
npm test
node bin/agent-unwrapped.mjs --demo --no-open`} />
      <p>
        The website app lives under <code>apps/web</code> (TanStack Start). Install and docs routes
        are colocated at <code>apps/web/src/routes/docs/</code>.
      </p>

      <h3>Outputs</h3>
      <ul>
        <li>
          <strong>story.html</strong> — self-contained, system fonts, no external telemetry
        </li>
        <li>
          <strong>post.txt / card.png / slides/</strong> — when <code>--export</code> succeeds
        </li>
        <li>
          <strong>wrapped.mp4</strong> (planned) — rendered locally when the video package is
          enabled; videos are never server-rendered
        </li>
      </ul>

      <Callout title="Community publishing">
        <p style={{ margin: 0 }}>
          Publishing to the public gallery is optional and separate from install. Only aggregated
          statistics and media you approve will leave your machine — never raw agent logs. That flow
          lands in a later phase; keep outputs local until you explicitly publish.
        </p>
      </Callout>
    </Prose>
  )
}