import { Link, createFileRoute } from '@tanstack/react-router'
import { Callout } from './-components/Callout'
import { CopyBlock } from './-components/CopyBlock'
import { Prose } from './-components/Prose'

export const Route = createFileRoute('/docs/privacy')({
  head: () => ({
    meta: [
      { title: 'Privacy & local-first · Agent Wrapped Docs' },
      {
        name: 'description',
        content:
          'What Agent Wrapped reads locally, what never uploads, how --private works, and what agents must ask before generating.',
      },
    ],
  }),
  component: PrivacyDocsPage,
})

function PrivacyDocsPage() {
  return (
    <Prose>
      <h2>Privacy &amp; local-first</h2>
      <p>
        Agent Wrapped is designed for developers who already keep agent transcripts and usage logs
        on disk. Analysis runs on your machine; the CLI does not phone home with prompts or code.
      </p>

      <Callout title="Local-first by default" tone="positive">
        <p style={{ margin: 0 }}>
          No account is required to install or generate a Wrapped. Telemetry is disabled for the
          ccusage subprocess. Your story is a static HTML file you control.
        </p>
      </Callout>

      <h3>What stays on your machine</h3>
      <ul>
        <li>Raw prompts and full conversation transcripts</li>
        <li>Source code, diffs, and repository file contents</li>
        <li>Absolute filesystem paths (project insights use display names you control)</li>
        <li>Credentials, API keys, and environment secrets</li>
      </ul>

      <h3>What the CLI reads</h3>
      <p>
        Collectors invoke{' '}
        <a href="https://github.com/ccusage/ccusage" rel="noreferrer">
          ccusage
        </a>{' '}
        with JSON output and telemetry turned off, then optionally scan Claude Code JSONL logs for
        behavioral stats ccusage does not expose (active time, parallel sessions, edited lines, and
        similar aggregates).
      </p>
      <p>Those reads stay local. They are inputs to deterministic math — not sent to a model for recap.</p>

      <h3>What can appear in your story</h3>
      <ul>
        <li>Aggregate token, session, and model usage</li>
        <li>Project display names — unless you choose anonymous mode</li>
        <li>
          At most one short, privacy-filtered repeated catchphrase (never full prompts)
        </li>
        <li>Charts and rankings derived from the aggregates above</li>
      </ul>

      <h3>Hiding project and file names</h3>
      <p>
        Use <code>--private</code> when repo names, paths, or client work might be sensitive.
        Agents should <strong>ask</strong> before running on real data; if you are unsure, default
        to private mode.
      </p>
      <CopyBlock command="npx agent-unwrapped --private" />

      <h3>Rules for coding agents</h3>
      <ol>
        <li>Ask whether project/file names should be hidden before generating on real data.</li>
        <li>Never silently enable <code>--private</code> or publishing — confirm preferences.</li>
        <li>Use <code>--demo</code> when the user only wants a preview.</li>
        <li>
          Do not upload raw logs, JSONL files, or <code>--json</code> output to third-party services
          unless the user explicitly requests it.
        </li>
        <li>Report the path to <code>story.html</code> after a successful run.</li>
      </ol>
      <CopyBlock command="Make my Agent Wrapped. Read https://agent-wrapped.princepal.dev/skill.md and follow it. Ask me about privacy, projects and video preferences before generating." />

      <h3>Optional public leaderboard</h3>
      <p>
        An interactive run asks if you want to join the public <a href="/explore">leaderboard</a>.
        The default answer is no. If you say yes, the CLI asks for a name and sends only these values:
      </p>
      <ul>
        <li>The name you enter</li>
        <li>Tokens, estimated cost, sessions, active days and period length</li>
        <li>Agent names with their token counts, and your archetype</li>
      </ul>
      <p>
        Prompts, code, project names and file names are never sent. To remove your entry, run{' '}
        <code>npx agent-unwrapped --leave-leaderboard</code> on the same machine.
      </p>

      <h3>Website vs CLI</h3>
      <p>
        This documentation site explains install and privacy; it does not receive your agent logs.
        When you visit pages here, normal web analytics may apply at the hosting layer — separate
        from the CLI, which remains local-first. See also the dedicated{' '}
        <Link to="/privacy">/privacy</Link> page when it ships on the same domain.
      </p>

      <p>
        Ready to install? Continue to the <Link to="/docs/install">install guide</Link>.
      </p>
    </Prose>
  )
}