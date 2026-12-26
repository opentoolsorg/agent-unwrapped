export {
  readAuthConfig,
  isAuthConfigured,
} from './config';
export {
  handleGitHubLogin,
  handleGitHubCallback,
  handleLogout,
  handleSessionJson,
} from './handlers';
export {
  readSession,
  getSessionUser,
  createSessionToken,
  attachSessionCookie,
  clearSessionCookie,
} from './session';
export {
  SESSION_COOKIE,
  OAUTH_STATE_COOKIE,
  GITHUB_OAUTH_SCOPE,
  type AuthConfig,
  type AuthConfigSource,
  type GitHubUserProfile,
  type SessionPayload,
} from './types';
export { buildGitHubAuthorizeUrl, githubCallbackUrl, validateReturnTo } from './oauth-urls.mjs';