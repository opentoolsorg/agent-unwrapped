import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildGitHubAuthorizeUrl,
  githubCallbackUrl,
  validateReturnTo,
} from '../apps/web/src/server/auth/oauth-urls.mjs';

describe('auth oauth-urls', () => {
  it('validateReturnTo allows same-origin paths only', () => {
    assert.equal(validateReturnTo('/dashboard'), '/dashboard');
    assert.equal(validateReturnTo('//evil.com'), null);
    assert.equal(validateReturnTo('https://evil.com'), null);
    assert.equal(validateReturnTo('/dashboard?tab=publish'), '/dashboard?tab=publish');
  });

  it('buildGitHubAuthorizeUrl sets required query params', () => {
    const url = buildGitHubAuthorizeUrl({
      clientId: 'cid',
      redirectUri: 'https://agent-wrapped.princepal.dev/auth/github/callback',
      state: 'signed-state',
    });
    const parsed = new URL(url);
    assert.equal(parsed.hostname, 'github.com');
    assert.equal(parsed.searchParams.get('client_id'), 'cid');
    assert.equal(parsed.searchParams.get('state'), 'signed-state');
    assert.equal(parsed.searchParams.get('scope'), 'read:user');
  });

  it('githubCallbackUrl is stable', () => {
    assert.equal(
      githubCallbackUrl('https://agent-wrapped.princepal.dev'),
      'https://agent-wrapped.princepal.dev/auth/github/callback',
    );
    assert.equal(
      githubCallbackUrl('http://localhost:8787/'),
      'http://localhost:8787/auth/github/callback',
    );
  });
});