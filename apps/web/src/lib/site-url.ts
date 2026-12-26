const DEFAULT_SITE_URL = 'https://agent-wrapped.princepal.dev'

export function getSiteUrl(): string {
  const fromEnv =
    (typeof process !== 'undefined' && process.env.SITE_URL) ||
    import.meta.env.VITE_SITE_URL

  const value =
    typeof fromEnv === 'string' && fromEnv.trim() ? fromEnv.trim() : DEFAULT_SITE_URL

  return value.replace(/\/$/, '')
}