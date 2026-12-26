import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createProjectResolver } from '@agent-unwrapped/collectors';

function setup() {
  const home = mkdtempSync(join(tmpdir(), 'agent-unwrapped-home-'));
  const write = (path, text) => {
    mkdirSync(join(home, path, '..'), { recursive: true });
    writeFileSync(join(home, path), text);
  };
  write('oss/shop/.git/config', '[remote "origin"]\n\turl = https://user:secret@github.com/acme/storefront.git\n');
  write('oss/shop/apps/web/package.json', '{}');
  write('oss/shop-fix/.git', `gitdir: ${home}/oss/shop/.git/worktrees/shop-fix\n`);
  write('oss/local/.git/config', '[core]\n');
  const resolver = createProjectResolver({ home, tempFolders: [join(home, 'tmp')] });
  return { home, name: (path) => resolver.projectOfFolder(join(home, path))?.name ?? null, resolver };
}

test('nested packages and worktrees belong to the git repository', () => {
  const { name, home, resolver } = setup();
  assert.equal(name('oss/shop/apps/web/src'), 'storefront');
  assert.equal(name('oss/shop-fix'), 'storefront');
  assert.equal(name('oss/shop/.claude/worktrees/deleted'), 'storefront');
  assert.equal(name('oss/local/src'), 'local');
  assert.doesNotMatch(resolver.projectOfFolder(join(home, 'oss/shop')).key, /secret/);
});

test('folders without git use the first real folder name', () => {
  const { name } = setup();
  assert.equal(name('code/notes/src/deep'), 'notes');
  assert.equal(name('code/src'), null);
  assert.equal(name(''), null);
});

test('temporary files belong to the project of the session', () => {
  const { home, resolver } = setup();
  const file = join(home, 'tmp/scratchpad/_work/a.js');
  assert.equal(resolver.projectOfFile(file, join(home, 'oss/shop')).name, 'storefront');
  assert.equal(resolver.projectOfFile(file, home), null);
});
