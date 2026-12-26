# Fixtures

Synthetic usage samples for tests and local development. Never commit real agent logs, prompts, or credentials.

## Layout

| Path | Purpose |
| --- | --- |
| `ccusage-report.json` | Normalized ccusage JSON for unit tests |
| `claude-ccusage/` | Template Claude Code `projects/**` JSONL for ccusage integration tests (`{{placeholders}}` expanded in `test/helpers/fixtures.mjs`) |
| `claude-extras/` | Sample JSONL + `workrepo/package.json` for Claude extras privacy tests; paths in JSONL are **relative** (no host absolute paths) |
| `wrapped-demo.json` | Full Wrapped model for Remotion scene previews (synthetic demo data + optional `video` metadata) |

Placeholders like `{{CLAUDE_ROOT}}` and `{{SESSION_A_TS}}` are filled when tests copy fixtures into a temp directory.