import assert from 'node:assert/strict';
import { statSync } from 'node:fs';

export function modeBits(path) {
  return statSync(path).mode & 0o777;
}

/**
 * Assert POSIX permission bits. macOS CI runners sometimes inherit group ACL bits on
 * new files even after chmod; require owner bits to match and deny group/other access.
 */
export function assertMode(path, expected) {
  const actual = modeBits(path);
  if (process.platform === 'darwin') {
    const owner = expected & 0o700;
    assert.equal(actual & 0o700, owner, `owner mode for ${path}: expected ${owner.toString(8)}, got ${(actual & 0o700).toString(8)}`);
    assert.equal(actual & 0o077, 0, `group/other must be denied for ${path}, got ${actual.toString(8)}`);
    return;
  }
  assert.equal(actual, expected, `mode for ${path}`);
}