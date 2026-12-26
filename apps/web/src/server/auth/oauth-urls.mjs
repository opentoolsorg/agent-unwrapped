/**
 * Pure URL helpers (plain JS so root `npm test` can cover them without a TS build).
 */

const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';

/**
 * @param {string} returnTo
 * @returns {string | null}
 */
export function validateReturnTo(returnTo) {
  if (!returnTo || typeof returnTo !== 'string') return '/dashboard';
  if (!returnTo.startsWith('/') || returnTo.startsWith('//')) return null;
  if (returnTo.includes('\\') || returnTo.includes('\0')) return null;
  try {
    const path = new URL(returnTo, 'https://example.invalid');
    if (path.origin !== 'https://example.invalid') return null;
  } catch {
    return null;
  }
  return returnTo;
}

/**
 * @param {{
 *   clientId: string;
 *   redirectUri: string;
 *   state: string;
 *   scope?: string;
 * }} opts
 */
export function buildGitHubAuthorizeUrl(opts) {
  const url = new URL(GITHUB_AUTHORIZE_URL);
  url.searchParams.set('client_id', opts.clientId);
  url.searchParams.set('redirect_uri', opts.redirectUri);
  url.searchParams.set('scope', opts.scope ?? 'read:user');
  url.searchParams.set('state', opts.state);
  return url.toString();
}

/**
 * @param {string} baseUrl
 */
export function githubCallbackUrl(baseUrl) {
  return new URL('/auth/github/callback', baseUrl.replace(/\/$/, '')).toString();
}