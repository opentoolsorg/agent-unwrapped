import { createServerFn } from '@tanstack/react-start';
import { env } from 'cloudflare:workers';
import { getEntry, getLeaderboard } from './store.mjs';

export type LeaderboardEntry = {
  id: string;
  name: string;
  tokens: number;
  cost: number;
  sessions: number;
  activeDays: number;
  days: number;
  archetype: string;
  agents: Array<{ id: string; tokens: number }>;
  updatedAt: number;
};

export type Leaderboard = {
  entries: LeaderboardEntry[];
  totals: { people: number; tokens: number; cost: number };
};

export const fetchLeaderboard = createServerFn({ method: 'GET' }).handler(
  (): Promise<Leaderboard> => getLeaderboard(env.DB),
);

export const fetchLeaderboardEntry = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(({ data }): Promise<LeaderboardEntry | null> => getEntry(env.DB, data));
