import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let cache;

/** Tiny exit-0 / exit-1 scripts for spawn-based tests (macOS has no /bin/true). */
export function fakeExecutables() {
  if (cache) return cache;
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-shims-'));
  const truePath = join(dir, 'exit-0');
  const falsePath = join(dir, 'exit-1');
  for (const [path, code] of [[truePath, 0], [falsePath, 1]]) {
    writeFileSync(path, `#!/bin/sh\nexit ${code}\n`);
    chmodSync(path, 0o755);
  }
  cache = { dir, truePath, falsePath };
  return cache;
}