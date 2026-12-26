import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(fileURLToPath(new URL('../../', import.meta.url)));

export function fixturePath(...segments) {
  return join(repoRoot, 'fixtures', ...segments);
}

export function readFixture(...segments) {
  return readFileSync(fixturePath(...segments), 'utf8');
}

export function readFixtureJson(...segments) {
  return JSON.parse(readFixture(...segments));
}

/** Copy a fixture subtree into a temp directory. */
export function copyFixtureTree(name, destDir) {
  const src = fixturePath(name);
  mkdirSync(destDir, { recursive: true });
  cpSync(src, destDir, { recursive: true });
}

/** Replace {{tokens}} in fixture text files under destDir (single-level files ok). */
export function applyTemplateDir(destDir, replacements) {
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && (entry.name.endsWith('.jsonl') || entry.name.endsWith('.json'))) {
        let text = readFileSync(full, 'utf8');
        for (const [key, value] of Object.entries(replacements)) {
          text = text.replaceAll(`{{${key}}}`, value);
        }
        writeFileSync(full, text);
      }
    }
  };
  walk(destDir);
}

/** ISO timestamps for ccusage integration tests (anchored, UTC-based). */
export function ccusageLogTimestamps(anchor = new Date()) {
  const base = anchor instanceof Date ? anchor : new Date(anchor);
  const at = (daysBack, hourUtc) => {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() - daysBack);
    d.setUTCHours(hourUtc, 0, 0, 0, 0);
    return d.toISOString();
  };
  return {
    SESSION_A: at(2, 10),
    SESSION_B: at(1, 11),
  };
}

export function materializeClaudeCcusageFixture(destDir, options = {}) {
  copyFixtureTree('claude-ccusage', destDir);
  const stamps = ccusageLogTimestamps(options.anchor);
  applyTemplateDir(destDir, {
    SESSION_A_TS: stamps.SESSION_A,
    SESSION_B_TS: stamps.SESSION_B,
    SESSION_A: 'session-a',
    SESSION_B: 'session-b',
    MSG_A: 'msg-a',
    MSG_B: 'msg-b',
    REQ_A: 'req-a',
    REQ_B: 'req-b',
  });
  return { destDir, stamps };
}

export function materializeClaudeExtrasFixture(destDir) {
  copyFixtureTree('claude-extras', destDir);
  applyTemplateDir(destDir, { CLAUDE_ROOT: destDir });
  return { destDir };
}