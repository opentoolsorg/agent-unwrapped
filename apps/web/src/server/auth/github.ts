import { buildGitHubAuthorizeUrl, githubCallbackUrl } from './oauth-urls.mjs';
import {
  GITHUB_OAUTH_SCOPE,
  GITHUB_TOKEN_URL,
  GITHUB_USER_URL,
  type AuthConfig,
  type GitHubUserProfile,
} from './types';

type GitHubTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

type GitHubApiUser = {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
};

export function getGitHubRedirectUri(config: AuthConfig): string {
  return githubCallbackUrl(config.baseUrl);
}

export function buildAuthorizeRedirect(config: AuthConfig, state: string): string {
  return buildGitHubAuthorizeUrl({
    clientId: config.clientId,
    redirectUri: getGitHubRedirectUri(config),
    state,
    scope: GITHUB_OAUTH_SCOPE,
  });
}

export async function exchangeCodeForToken(
  config: AuthConfig,
  code: string,
): Promise<string> {
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code,
    redirect_uri: getGitHubRedirectUri(config),
  });

  const res = await fetch(GITHUB_TOKEN_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  if (!res.ok) {
    throw new Error(`GitHub token exchange failed (${res.status})`);
  }

  const data = (await res.json()) as GitHubTokenResponse;
  if (data.error || !data.access_token) {
    throw new Error(data.error_description ?? data.error ?? 'GitHub token error');
  }
  return data.access_token;
}

export async function fetchGitHubUser(
  accessToken: string,
): Promise<GitHubUserProfile> {
  const res = await fetch(GITHUB_USER_URL, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': 'Agent-Wrapped',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (!res.ok) {
    throw new Error(`GitHub user fetch failed (${res.status})`);
  }

  const user = (await res.json()) as GitHubApiUser;
  return {
    id: user.id,
    login: user.login,
    name: user.name,
    avatarUrl: user.avatar_url,
  };
}