import test from 'node:test';
import assert from 'node:assert/strict';
import { handleWrappedMediaDownload } from '../apps/web/src/server/media/download-handler.mjs';

test('video download redirects to demo asset when R2 is empty', async () => {
  const response = await handleWrappedMediaDownload(undefined, 'entry-1', 'video', 'https://agent-wrapped.test/w/entry-1');
  assert.equal(response.status, 302);
  assert.match(response.headers.get('location'), /agent-wrapped-demo\.mp4$/);
});

test('card download redirects to OG card endpoint', async () => {
  const response = await handleWrappedMediaDownload(undefined, 'entry-1', 'card', 'https://agent-wrapped.test/w/entry-1');
  assert.equal(response.status, 302);
  assert.match(response.headers.get('location'), /\/api\/og\/card\/entry-1\?download=1/);
});