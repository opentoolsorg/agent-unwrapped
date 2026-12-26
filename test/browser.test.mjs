import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { captureScreenshot, findBrowser } from '../lib/browser.mjs';

test('browser pipe rejects promptly when the browser exits before replying', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-browser-test-'));
  const started = Date.now();
  await assert.rejects(
    captureScreenshot('/bin/false', 'about:blank', join(dir, 'x.png'), { width: 100, height: 100 }),
    /browser exited|timed out|write|closed|pipe|econnreset/i,
  );
  assert.ok(Date.now() - started < 5000, 'browser failure should not wait forever');
});

test('findBrowser honors CHROME_PATH before PATH lookup', () => {
  assert.equal(findBrowser([], '', { env: { CHROME_PATH: '/bin/true' }, platform: 'linux' }), '/bin/true');
  assert.equal(findBrowser([], '', { env: { CHROME_PATH: '/bin/true' }, platform: 'darwin' }), '/bin/true');
});
