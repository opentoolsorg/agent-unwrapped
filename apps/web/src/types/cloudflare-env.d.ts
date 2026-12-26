declare module 'cloudflare:workers' {
  export const env: {
    DB: unknown;
    LEADERBOARD_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
  };
}
