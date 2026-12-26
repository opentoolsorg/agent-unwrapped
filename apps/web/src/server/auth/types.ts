/** GitHub user fields we persist in the browser session (no tokens). */
export type GitHubUserProfile = {
  id: number;
  login: string;
  name: string | null;
  avatarUrl: string;
};

export type SessionPayload = {
  v: 1;
  provider: 'github';
  user: GitHubUserProfile;
  iat: number;
  exp: number;
};

export type AuthConfig = {
  clientId: string;
  clientSecret: string;
  authSecret: string;
  baseUrl: string;
};

export type AuthConfigSource = Record<string, string | undefined>;

export const SESSION_COOKIE = '__Host-au_session';
export const OAUTH_STATE_COOKIE = '__Host-au_oauth_state';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
export const OAUTH_STATE_MAX_AGE_SECONDS = 60 * 10;

export const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';
export const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
export const GITHUB_USER_URL = 'https://api.github.com/user';
export const GITHUB_OAUTH_SCOPE = 'read:user';