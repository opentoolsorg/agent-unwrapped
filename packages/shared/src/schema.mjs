import { z } from 'zod';

export const WRAPPED_VERSION = 1;

const agentRowSchema = z.object({
  id: z.string(),
  tokens: z.number(),
  cost: z.number(),
  sessions: z.number().optional(),
  inputTokens: z.number().optional(),
  outputTokens: z.number().optional(),
  cacheCreationTokens: z.number().optional(),
  cacheReadTokens: z.number().optional(),
  share: z.number().optional(),
  models: z.array(z.string()).optional(),
});

const modelRowSchema = z.object({
  name: z.string(),
  tokens: z.number(),
  cost: z.number(),
  agents: z.array(z.string()),
  priced: z.boolean().optional(),
  estimated: z.boolean().optional(),
});

const pricingCoverageSchema = z.object({
  tableVersion: z.string(),
  sessions: z.object({
    total: z.number(),
    priced: z.number(),
    unpriced: z.number(),
    percentPriced: z.number(),
  }),
  models: z.object({
    total: z.number(),
    priced: z.number(),
    unpriced: z.number(),
    percentPriced: z.number(),
    unknown: z.array(z.string()),
  }),
  unpricedModels: z.array(z.string()),
  estimatedModels: z.array(z.string()),
});

const dailyRowSchema = z.object({
  date: z.string(),
  tokens: z.number(),
  cost: z.number(),
  agents: z.record(z.unknown()).or(z.array(z.unknown())).optional(),
});

const monthlyRowSchema = z.object({
  month: z.string(),
  tokens: z.number(),
  cost: z.number(),
});

const rangeSchema = z.object({
  first: z.number().nullable(),
  last: z.number().nullable(),
  days: z.number(),
});

const periodWindowSchema = z.object({
  label: z.string(),
  since: z.string(),
  until: z.string(),
  totals: z
    .object({
      tokens: z.number(),
      cost: z.number(),
      sessions: z.number(),
      activeDays: z.number(),
    })
    .optional(),
});

const periodSchema = z.object({
  kind: z.enum(['rolling', 'monthly', 'yearly']),
  label: z.string(),
  since: z.string(),
  until: z.string(),
  compare: periodWindowSchema.optional(),
});

const totalsSchema = z.object({
  tokens: z.number(),
  inputTokens: z.number(),
  outputTokens: z.number(),
  cacheCreationTokens: z.number(),
  cacheReadTokens: z.number(),
  cost: z.number(),
  sessions: z.number(),
  activeDays: z.number(),
});

const highlightsSchema = z.object({
  peakDay: z.unknown().nullable(),
  peakMonth: z.unknown().nullable(),
  topAgent: z.unknown().nullable(),
  topModel: z.unknown().nullable(),
  cacheShare: z.number(),
  cacheSavings: z.number().optional(),
  unpricedModels: z.array(z.string()).optional(),
  estimatedModels: z.array(z.string()).optional(),
});

const hourlySchema = z.object({
  hoursOfDay: z.array(z.number()),
  weekdays: z.array(z.number()),
  peakHour: z.number(),
  peakHourLabel: z.string(),
  nightShare: z.number(),
  busiestDay: z.object({ day: z.string(), hours: z.number() }).nullable(),
  latestNight: z.number().nullable(),
  promptCount: z.number(),
});

const conversationSchema = z.object({
  prompts: z.number(),
  promptWords: z.number(),
  avgPromptWords: z.number(),
  medianPromptWords: z.number(),
  claudeWords: z.number(),
  wordsPerPromptWord: z.number().nullable(),
  thinkingBlocks: z.number(),
  catchphrase: z.unknown().nullable(),
  interrupts: z.number(),
  rejections: z.number(),
  steerRate: z.number(),
  nightRate: z.number(),
  politeRate: z.number(),
  phrases: z.record(z.number()),
  webSearches: z.number(),
  subagents: z.number(),
});

/** Full local Wrapped model produced by core + collectors. */
export const wrappedModelSchema = z.object({
  version: z.literal(WRAPPED_VERSION),
  generatedAt: z.number(),
  private: z.boolean(),
  range: rangeSchema,
  totals: totalsSchema,
  agents: z.array(agentRowSchema),
  models: z.array(modelRowSchema),
  daily: z.array(dailyRowSchema),
  monthly: z.array(monthlyRowSchema),
  pricing: pricingCoverageSchema.optional(),
  highlights: highlightsSchema,
  hourly: hourlySchema.nullable(),
  conversation: conversationSchema.nullable(),
  claudeExtras: z.record(z.unknown()).nullable(),
  period: periodSchema.optional(),
});

/**
 * Subset safe to publish to the community gallery (no private flag, aggregated headline fields).
 * Daily/monthly series and raw claudeExtras stay local unless explicitly approved in later phases.
 */
export const publishedWrappedSchema = wrappedModelSchema
  .pick({
    version: true,
    generatedAt: true,
    range: true,
    totals: true,
    agents: true,
    models: true,
    highlights: true,
  })
  .extend({
    private: z.literal(false),
    archetype: z.string().optional(),
    displayName: z.string().optional(),
    handle: z.string().optional(),
  });

export function validateWrappedModel(value) {
  return wrappedModelSchema.parse(value);
}

export function validatePublishedWrapped(value) {
  return publishedWrappedSchema.parse(value);
}