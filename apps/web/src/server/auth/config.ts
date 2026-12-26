import type { AuthConfig, AuthConfigSource } from './types';

const PLACEHOLDER_PATTERN = /^(changeme|placeholder|your-|xxx|todo)/i;

function isPlaceholder(value: string | undefined): boolean {
  if (!value?.trim()) return true;
  return PLACEHOLDER_PATTERN.test(value.trim());
}

/**
 * Read Worker / process env. Missing or placeholder values mean auth is not live yet.
 */
export function readAuthConfig(source: AuthConfigSource): AuthConfig | null {
  const clientId = source.GITHUB_CLIENT_ID?.trim();
  const clientSecret = source.GITHUB_CLIENT_SECRET?.trim();
  const authSecret = source.AUTH_SECRET?.trim();
  const baseUrl = (source.AUTH_BASE_URL ?? source.PUBLIC_URL)?.trim();

  if (
    isPlaceholder(clientId) ||
    isPlaceholder(clientSecret) ||
    isPlaceholder(authSecret) ||
    !baseUrl
  ) {
    return null;
  }

  try {
    const parsed = new URL(baseUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
  } catch {
    return null;
  }

  if (authSecret.length < 32) return null;

  return {
    clientId: clientId!,
    clientSecret: clientSecret!,
    authSecret,
    baseUrl: baseUrl.replace(/\/$/, ''),
  };
}

export function isAuthConfigured(source: AuthConfigSource): boolean {
  return readAuthConfig(source) !== null;
}