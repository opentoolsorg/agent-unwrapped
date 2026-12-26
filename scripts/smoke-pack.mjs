// Packs the CLI, installs the tarball in an empty folder and runs it as an npm user would.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const work = mkdtempSync(join(tmpdir(), 'agent-unwrapped-pack-'));
const app = join(work, 'app');
const home = join(work, 'home');

function cli(...args) {
  return execFileSync(join(app, 'node_modules/.bin/agent-unwrapped'), args, {
    cwd: app,
    encoding: 'utf8',
    // An empty home keeps the developer's own agent logs out of the results.
    env: { PATH: process.env.PATH, HOME: home, TZ: 'UTC', AGENT_UNWRAPPED_NO_OPEN: '1' },
  });
}

function writeClaudeLog(dir) {
  const timestamp = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const rows = [
    { uuid: 'u1', type: 'user', timestamp, sessionId: 's1', message: { content: 'please fix this bug' } },
    { uuid: 'a1', type: 'assistant', timestamp, sessionId: 's1', requestId: 'r1', message: { id: 'm1', model: 'claude-sonnet-4-20250514', content: [], usage: { input_tokens: 1000, output_tokens: 500 } } },
  ];
  mkdirSync(join(dir, 'projects/fixture'), { recursive: true });
  writeFileSync(join(dir, 'projects/fixture/s1.jsonl'), rows.map((row) => JSON.stringify(row)).join('\n'));
}

try {
  mkdirSync(app);
  mkdirSync(home);
  execFileSync('npm', ['pack', '--pack-destination', work], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
  const { name, version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const tarball = join(work, `${name}-${version}.tgz`);

  const files = execFileSync('tar', ['-tzf', tarball], { encoding: 'utf8' }).trim().split('\n');
  const unexpected = files.filter((file) => !/^package\/(dist\/|package\.json$|README\.md$|LICENSE$|NOTICE$|skill\.md$)/.test(file));
  assert.deepEqual(unexpected, [], 'unexpected files in the tarball');

  writeFileSync(join(app, 'package.json'), '{"private":true}');
  execFileSync('npm', ['install', '--no-audit', '--no-fund', tarball], { cwd: app, stdio: 'inherit' });

  assert.match(cli('--help'), /Usage: npx agent-unwrapped/);
  assert.ok(JSON.parse(cli('--demo', '--json')).totals.tokens > 0);

  cli('--demo', '--yes', '--no-publish', '--export', 'out');
  const story = readFileSync(join(app, 'agent-unwrapped.html'), 'utf8');
  assert.doesNotMatch(story, /\/\*__[A-Z_]+__\*\//, 'story has an unfilled template slot');
  assert.ok(statSync(join(app, 'out/story.html')).size > 0);

  const logs = join(work, 'claude');
  writeClaudeLog(logs);
  assert.equal(JSON.parse(cli('--dir', logs, '--yes', '--json')).totals.tokens, 1500);

  console.log(`pack smoke test passed: ${files.length} files, ${statSync(tarball).size} bytes`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
