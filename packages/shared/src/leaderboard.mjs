import { z } from 'zod';

const MAX_TOKENS = 1e15;
const MAX_COST = 1e9;
const MAX_COUNT = 1e7;

// Control, zero-width and text-direction characters can hide or reorder a public name.
const UNSAFE_NAME = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;

const count = z.number().int().nonnegative();

export const leaderboardNameSchema = z
  .string()
  .trim()
  .min(1, 'Enter a name')
  .max(40, 'Use 40 characters or fewer')
  .refine((name) => !UNSAFE_NAME.test(name), 'Use visible characters only');

/** Everything a person sends to the public leaderboard. It has no project, file or prompt data. */
export const leaderboardEntrySchema = z
  .object({
    name: leaderboardNameSchema,
    tokens: count.positive().max(MAX_TOKENS),
    cost: z.number().nonnegative().max(MAX_COST),
    sessions: count.max(MAX_COUNT),
    activeDays: count.max(MAX_COUNT),
    days: count.max(MAX_COUNT),
    archetype: z.string().min(1).max(40),
    agents: z
      .array(z.object({ id: z.string().regex(/^[a-z0-9][a-z0-9_-]{0,31}$/), tokens: count.max(MAX_TOKENS) }).strict())
      .min(1)
      .max(20),
  })
  .strict();

/** The owner token lets the same machine update or remove its own entry. */
export const leaderboardSubmissionSchema = z
  .object({
    id: z.string().uuid(),
    ownerToken: z.string().regex(/^[a-f0-9]{64}$/),
    entry: leaderboardEntrySchema,
  })
  .strict();
