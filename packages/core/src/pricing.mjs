/** Embedded public API list prices (USD per token). Claude rates: https://platform.claude.com/docs/en/about-claude/pricing. Other rates: ccusage and LiteLLM. */
export const PRICING_TABLE_VERSION = '2026-12-26';

/** @typedef {{ input: number, output: number, cacheCreate: number, cacheRead: number }} ModelRates */

/** @type {Record<string, ModelRates>} */
export const MODEL_RATES = {
  'claude-fable-5-2': { input: 8e-6, output: 40e-6, cacheCreate: 10e-6, cacheRead: 0.2e-6 },
  'claude-fable-5-1': { input: 10e-6, output: 50e-6, cacheCreate: 12.5e-6, cacheRead: 0.25e-6 },
  'claude-fable-5': { input: 10e-6, output: 50e-6, cacheCreate: 12.5e-6, cacheRead: 1e-6 },
  'claude-opus-5-6': { input: 4e-6, output: 20e-6, cacheCreate: 5e-6, cacheRead: 0.2e-6 },
  'claude-opus-5-5': { input: 4e-6, output: 20e-6, cacheCreate: 5e-6, cacheRead: 0.2e-6 },
  'claude-opus-5': { input: 5e-6, output: 25e-6, cacheCreate: 6.25e-6, cacheRead: 0.5e-6 },
  'claude-opus-4-8': { input: 5e-6, output: 25e-6, cacheCreate: 6.25e-6, cacheRead: 0.5e-6 },
  'claude-opus-4-7': { input: 5e-6, output: 25e-6, cacheCreate: 6.25e-6, cacheRead: 0.5e-6 },
  'claude-opus-4-6': { input: 5e-6, output: 25e-6, cacheCreate: 6.25e-6, cacheRead: 0.5e-6 },
  'claude-sonnet-5-6': { input: 2e-6, output: 10e-6, cacheCreate: 2.5e-6, cacheRead: 0.1e-6 },
  'claude-sonnet-5-5': { input: 2e-6, output: 10e-6, cacheCreate: 2.5e-6, cacheRead: 0.1e-6 },
  'claude-sonnet-5': { input: 2e-6, output: 10e-6, cacheCreate: 2.5e-6, cacheRead: 0.2e-6 },
  'claude-sonnet-4-5': { input: 3e-6, output: 15e-6, cacheCreate: 3.75e-6, cacheRead: 0.3e-6 },
  // Lowest tier. Prompts over 100,000 tokens cost more, but daily totals do not show prompt size.
  'claude-haiku-5-5': { input: 0.1e-6, output: 0.5e-6, cacheCreate: 0.125e-6, cacheRead: 0.01e-6 },
  'claude-sonnet-4': { input: 3e-6, output: 15e-6, cacheCreate: 3.75e-6, cacheRead: 0.3e-6 },
  'claude-sonnet-4-6': { input: 3e-6, output: 15e-6, cacheCreate: 3.75e-6, cacheRead: 0.3e-6 },
  'claude-opus-4': { input: 15e-6, output: 75e-6, cacheCreate: 18.75e-6, cacheRead: 1.5e-6 },
  'claude-opus-4-5': { input: 5e-6, output: 25e-6, cacheCreate: 6.25e-6, cacheRead: 0.5e-6 },
  'claude-haiku-4-5': { input: 1e-6, output: 5e-6, cacheCreate: 1.25e-6, cacheRead: 0.1e-6 },
  'gpt-5': { input: 1.25e-6, output: 10e-6, cacheCreate: 1.25e-6, cacheRead: 0.125e-6 },
  'gpt-5.1': { input: 1.25e-6, output: 10e-6, cacheCreate: 1.25e-6, cacheRead: 0.125e-6 },
  'gpt-5.3-codex': { input: 1.75e-6, output: 14e-6, cacheCreate: 1.75e-6, cacheRead: 0.175e-6 },
  'gpt-5.4': { input: 2.5e-6, output: 15e-6, cacheCreate: 2.5e-6, cacheRead: 0.25e-6 },
  'gpt-5.4-mini': { input: 0.75e-6, output: 4.5e-6, cacheCreate: 0.75e-6, cacheRead: 0.075e-6 },
  'gpt-5.5': { input: 5e-6, output: 30e-6, cacheCreate: 5e-6, cacheRead: 0.5e-6 },
  'gpt-5.6': { input: 5e-6, output: 30e-6, cacheCreate: 6.25e-6, cacheRead: 0.5e-6 },
  'gpt-5.6-sol': { input: 5e-6, output: 30e-6, cacheCreate: 6.25e-6, cacheRead: 0.5e-6 },
  'gpt-5.6-terra': { input: 2e-6, output: 12e-6, cacheCreate: 2.5e-6, cacheRead: 0.2e-6 },
  'gpt-5.6-luna': { input: 0.2e-6, output: 1.2e-6, cacheCreate: 0.25e-6, cacheRead: 0.02e-6 },
  'gpt-6-astra': { input: 10e-6, output: 50e-6, cacheCreate: 12.5e-6, cacheRead: 1e-6 },
  'gpt-6-sol': { input: 2e-6, output: 10e-6, cacheCreate: 2.5e-6, cacheRead: 0.2e-6 },
  'gpt-6-luna': { input: 0.1e-6, output: 0.5e-6, cacheCreate: 0.125e-6, cacheRead: 0.01e-6 },
  'gpt-6.1-sol': { input: 2e-6, output: 10e-6, cacheCreate: 2.5e-6, cacheRead: 0.1e-6 },
  'gpt-6.1-terra': { input: 1e-6, output: 5e-6, cacheCreate: 1.25e-6, cacheRead: 0.05e-6 },
  'gpt-6.2-astra': { input: 8e-6, output: 40e-6, cacheCreate: 10e-6, cacheRead: 0.4e-6 },
  'gpt-6.2-sol': { input: 2e-6, output: 10e-6, cacheCreate: 2.5e-6, cacheRead: 0.1e-6 },
  'gpt-6.3-astra': { input: 8e-6, output: 40e-6, cacheCreate: 10e-6, cacheRead: 0.4e-6 },
  'qwen3-coder-plus': { input: 1e-6, output: 5e-6, cacheCreate: 1e-6, cacheRead: 0.2e-6 },
  'moonshot/kimi-k2-thinking': { input: 0.6e-6, output: 2.5e-6, cacheCreate: 0.6e-6, cacheRead: 0.15e-6 },
  'gemini-2.0-flash': { input: 0.1e-6, output: 0.4e-6, cacheCreate: 0.1e-6, cacheRead: 0.025e-6 },
};

/** Models resolved via alias inherit pricing but count as estimated when the alias is not exact. */
const MODEL_ALIASES = new Map([
  ['claude-sonnet-4-20250514', 'claude-sonnet-4'],
  ['anthropic.claude-sonnet-4-20250514-v1:0', 'claude-sonnet-4'],
  ['claude-opus-4-20250514', 'claude-opus-4'],
  ['gpt-5-codex', 'gpt-5.3-codex'],
  ['qwen3-coder', 'qwen3-coder-plus'],
]);

function n(value) {
  return Number.isFinite(value) ? value : 0;
}

function round(value, digits = 6) {
  const scale = 10 ** digits;
  return Math.round(n(value) * scale) / scale;
}

export function normalizeModelName(name) {
  let raw = String(name ?? 'unknown').trim();
  if (!raw) raw = 'unknown';
  raw = raw.replace(/^\[[^\]]+\]\s*/, '');
  if (raw.includes('/')) {
    const parts = raw.split('/').filter(Boolean);
    raw = parts.length > 1 && parts[0].includes('.') ? raw : parts.at(-1);
  }
  raw = raw.replace(/^anthropic\./, '');
  const dated = raw.replace(/-v\d+(:\d+)?$/i, '');
  return dated.toLowerCase();
}

/**
 * @returns {{ key: string | null, rates: ModelRates | null, estimated: boolean }}
 */
export function resolveModelPricing(modelName) {
  const normalized = normalizeModelName(modelName);
  const aliasTarget = MODEL_ALIASES.get(normalized);
  const candidates = [
    aliasTarget,
    normalized,
    normalized.replace(/-\d{8}$/, ''),
  ].filter(Boolean);

  for (const candidate of candidates) {
    const rates = MODEL_RATES[candidate];
    if (rates) {
      const estimated = Boolean(aliasTarget && aliasTarget === candidate) || normalized !== candidate;
      return { key: candidate, rates, estimated };
    }
  }

  for (const [key, rates] of Object.entries(MODEL_RATES)) {
    if (normalized === key || normalized.endsWith(`-${key}`) || normalized.startsWith(`${key}-`)) {
      return { key, rates, estimated: normalized !== key };
    }
  }

  return { key: null, rates: null, estimated: false };
}

/**
 * @param {string} modelName
 * @param {{ inputTokens?: number, outputTokens?: number, cacheCreationTokens?: number, cacheReadTokens?: number }} usage
 */
export function priceModelUsage(modelName, usage) {
  const resolved = resolveModelPricing(modelName);
  if (!resolved.rates) {
    return { cost: 0, priced: false, estimated: false, key: null };
  }
  const { rates, estimated, key } = resolved;
  const cost = round(
    n(usage.inputTokens) * rates.input
    + n(usage.outputTokens) * rates.output
    + n(usage.cacheCreationTokens) * rates.cacheCreate
    + n(usage.cacheReadTokens) * rates.cacheRead,
  );
  return { cost, priced: true, estimated, key };
}

function share(priced, total) {
  return total ? round(priced / total, 4) : 0;
}

/**
 * @param {object} params
 * @param {Array<{ agent?: string, modelBreakdowns?: object[] }>} params.sessionRows
 * @param {Iterable<string>} params.modelNames
 */
export function buildPricingCoverage({ sessionRows = [], modelNames = [] }) {
  const models = [...new Set([...modelNames].filter(Boolean))].sort();
  const pricedModels = [];
  const unpricedModels = [];
  const estimatedModels = [];

  for (const name of models) {
    const { priced, estimated } = priceModelUsage(name, {});
    if (priced) {
      pricedModels.push(name);
      if (estimated) estimatedModels.push(name);
    } else {
      unpricedModels.push(name);
    }
  }

  let sessionsTotal = 0;
  let sessionsPriced = 0;
  for (const row of sessionRows) {
    sessionsTotal += 1;
    const breakdowns = Array.isArray(row.modelBreakdowns) ? row.modelBreakdowns : [];
    if (!breakdowns.length) {
      continue;
    }
    const allPriced = breakdowns.every((b) => priceModelUsage(b.modelName || 'unknown', b).priced);
    if (allPriced) sessionsPriced += 1;
  }

  return {
    tableVersion: PRICING_TABLE_VERSION,
    sessions: {
      total: sessionsTotal,
      priced: sessionsPriced,
      unpriced: sessionsTotal - sessionsPriced,
      percentPriced: share(sessionsPriced, sessionsTotal),
    },
    models: {
      total: models.length,
      priced: pricedModels.length,
      unpriced: unpricedModels.length,
      percentPriced: share(pricedModels.length, models.length),
      unknown: unpricedModels,
    },
    unpricedModels,
    estimatedModels: [...new Set(estimatedModels)].sort(),
  };
}