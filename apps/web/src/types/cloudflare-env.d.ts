declare module 'cloudflare:workers' {
  export const env: {
    DB: unknown;
    LEADERBOARD_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
    RENDERED_MEDIA?: {
      get(key: string): Promise<{
        body: ReadableStream | null;
        writeHttpMetadata(headers: Headers): void;
      } | null>;
    };
  };
}