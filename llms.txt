# agent-unwrapped

Run `npx agent-unwrapped --yes` to create a local AI coding-agent usage Wrapped.

The CLI is local-first. It reads agent usage data already present on the machine, calculates deterministic statistics locally, writes a self-contained HTML story, and does not upload raw prompts, transcripts, code, repository content, or usage logs.

Recommended agent flow:

1. Run `npx agent-unwrapped --demo` first if the user wants a preview.
2. Ask before hiding project/file names; use `--private` when privacy matters.
3. Run `npx agent-unwrapped` for the real story.
4. Open the generated HTML file or report its path to the user.
5. Use `--json` only when structured data is explicitly requested.
