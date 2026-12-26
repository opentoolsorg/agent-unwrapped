import { WRAPPED_VERSION } from '@agent-unwrapped/shared';
import { buildHourly } from './hourly.mjs';
import { buildConversationInsights } from './conversation-insights.mjs';
import { buildPricingCoverage, priceModelUsage } from './pricing.mjs';

const DAY = 24 * 60 * 60 * 1000;

function n(value) {
  return Number.isFinite(value) ? value : 0;
}

function round(value, digits = 6) {
  const scale = 10 ** digits;
  return Math.round(n(value) * scale) / scale;
}

function parseDate(period) {
  const t = Date.parse(period);
  return Number.isFinite(t) ? t : null;
}

function rows(report, key) {
  return Array.isArray(report?.[key]) ? report[key] : [];
}

function addTo(map, key, delta) {
  const cur = map.get(key) || { tokens: 0, cost: 0, inputTokens: 0, outputTokens: 0, cacheCreationTokens: 0, cacheReadTokens: 0 };
  for (const [field, value] of Object.entries(delta)) cur[field] = n(cur[field]) + n(value);
  map.set(key, cur);
}

function breakdownUsage(model) {
  return {
    inputTokens: n(model.inputTokens),
    outputTokens: n(model.outputTokens),
    cacheCreationTokens: n(model.cacheCreationTokens),
    cacheReadTokens: n(model.cacheReadTokens),
  };
}

/** The cost of the same tokens when every cached token has the normal input price. */
function withoutCache(name, usage) {
  const { inputTokens, outputTokens, cacheCreationTokens, cacheReadTokens } = usage;
  return priceModelUsage(name, { inputTokens: inputTokens + cacheCreationTokens + cacheReadTokens, outputTokens }).cost;
}

function mergeModels(target, row, agent, modelNamesSeen) {
  for (const model of row.modelBreakdowns || []) {
    const name = model.modelName || 'unknown';
    modelNamesSeen.add(name);
    const usage = breakdownUsage(model);
    const priced = priceModelUsage(name, usage);
    const cur = target.get(name) || {
      name,
      tokens: 0,
      cost: 0,
      cacheSavings: 0,
      agents: new Set(),
      priced: true,
      estimated: false,
    };
    cur.tokens += usage.inputTokens + usage.outputTokens + usage.cacheCreationTokens + usage.cacheReadTokens;
    cur.cost += priced.cost;
    cur.cacheSavings += withoutCache(name, usage) - priced.cost;
    cur.priced = cur.priced && priced.priced;
    cur.estimated = cur.estimated || priced.estimated;
    if (agent) cur.agents.add(agent);
    target.set(name, cur);
  }
}

function agentRows(row) {
  if (Array.isArray(row.agents) && row.agents.length) return row.agents;
  if (row.agent && row.agent !== 'all') return [row];
  return [];
}

function pricedAgentTotals(ar) {
  let cost = 0;
  const breakdowns = ar.modelBreakdowns || [];
  if (breakdowns.length) {
    for (const model of breakdowns) {
      cost += priceModelUsage(model.modelName || 'unknown', breakdownUsage(model)).cost;
    }
    return cost;
  }
  return n(ar.totalCost);
}

function pricedRowCost(row) {
  const agentParts = agentRows(row);
  if (agentParts.length) {
    return round(agentParts.reduce((sum, ar) => sum + pricedAgentTotals(ar), 0));
  }
  if (row.modelBreakdowns?.length) {
    return round((row.modelBreakdowns || []).reduce((sum, model) => {
      return sum + priceModelUsage(model.modelName || 'unknown', breakdownUsage(model)).cost;
    }, 0));
  }
  return round(row.totalCost);
}

export function normalizeCcusage(report, options = {}) {
  const dailyRows = rows(report, 'daily');
  const monthlyRows = rows(report, 'monthly');
  const sessionRows = rows(report, 'session');
  const totals = report?.totals || {};

  const agents = new Map();
  const models = new Map();
  const daily = [];
  const monthly = [];
  const modelNamesSeen = new Set();

  for (const row of dailyRows) {
    const agentIds = [];
    for (const ar of agentRows(row)) {
      const id = ar.agent || 'unknown';
      agentIds.push(id);
      addTo(agents, id, {
        tokens: n(ar.totalTokens),
        cost: pricedAgentTotals(ar),
        inputTokens: n(ar.inputTokens),
        outputTokens: n(ar.outputTokens),
        cacheCreationTokens: n(ar.cacheCreationTokens),
        cacheReadTokens: n(ar.cacheReadTokens),
      });
      mergeModels(models, ar, id, modelNamesSeen);
    }
    if (!agentIds.length) mergeModels(models, row, row.agent === 'all' ? null : row.agent, modelNamesSeen);
    daily.push({
      date: row.period,
      tokens: n(row.totalTokens),
      cost: pricedRowCost(row),
      agents: agentIds.length ? [...new Set(agentIds)].sort() : (row.metadata?.agents || []),
    });
  }

  for (const row of monthlyRows) {
    monthly.push({ month: row.period, tokens: n(row.totalTokens), cost: round(row.totalCost) });
  }

  const sessionCounts = new Map();
  const agentsFromDaily = new Set(agents.keys());
  for (const row of sessionRows) {
    const id = row.agent || 'unknown';
    sessionCounts.set(id, (sessionCounts.get(id) || 0) + 1);
    for (const model of row.modelBreakdowns || []) modelNamesSeen.add(model.modelName || 'unknown');
    if (!agentsFromDaily.has(id)) {
      if (!agents.has(id)) {
        addTo(agents, id, {
          tokens: n(row.totalTokens),
          cost: pricedAgentTotals(row),
          inputTokens: n(row.inputTokens),
          outputTokens: n(row.outputTokens),
          cacheCreationTokens: n(row.cacheCreationTokens),
          cacheReadTokens: n(row.cacheReadTokens),
        });
      }
      mergeModels(models, row, id, modelNamesSeen);
    }
  }

  const totalTokens = n(totals.totalTokens) || daily.reduce((sum, d) => sum + d.tokens, 0);
  const totalCost = round(
    [...agents.values()].reduce((sum, a) => sum + a.cost, 0)
    || daily.reduce((sum, d) => sum + d.cost, 0),
  );

  for (const m of monthly) {
    const monthPrefix = m.month;
    m.cost = round(daily.filter((d) => d.date.startsWith(monthPrefix)).reduce((sum, d) => sum + d.cost, 0));
  }

  const agentList = [...agents.entries()].map(([id, value]) => ({
    id,
    tokens: Math.round(value.tokens),
    cost: round(value.cost),
    sessions: sessionCounts.get(id) || 0,
    inputTokens: Math.round(value.inputTokens),
    outputTokens: Math.round(value.outputTokens),
    cacheCreationTokens: Math.round(value.cacheCreationTokens),
    cacheReadTokens: Math.round(value.cacheReadTokens),
    share: totalTokens ? round(value.tokens / totalTokens, 4) : 0,
  })).sort((a, b) => b.tokens - a.tokens);

  const modelList = [...models.values()].map((m) => ({
    name: m.name,
    tokens: Math.round(m.tokens),
    cost: round(m.cost),
    agents: [...m.agents].sort(),
    priced: m.priced,
    estimated: m.estimated,
  })).sort((a, b) => b.tokens - a.tokens);

  const pricing = buildPricingCoverage({ sessionRows, modelNames: modelNamesSeen });

  const timestamps = daily.map((d) => parseDate(d.date)).filter(Boolean);
  const first = timestamps.length ? Math.min(...timestamps) : null;
  const last = timestamps.length ? Math.max(...timestamps) : null;
  const peakDay = daily.reduce((best, d) => (!best || d.tokens > best.tokens ? d : best), null);
  const peakMonth = monthly.reduce((best, m) => (!best || m.tokens > best.tokens ? m : best), null);
  const cacheTokens = n(totals.cacheReadTokens) + n(totals.cacheCreationTokens);

  return {
    version: WRAPPED_VERSION,
    generatedAt: options.now ? new Date(options.now).getTime() : Date.now(),
    private: Boolean(options.private),
    range: {
      first,
      last,
      days: first && last ? Math.max(1, Math.round((last - first) / DAY) + 1) : 0,
    },
    totals: {
      tokens: Math.round(totalTokens),
      inputTokens: Math.round(n(totals.inputTokens)),
      outputTokens: Math.round(n(totals.outputTokens)),
      cacheCreationTokens: Math.round(n(totals.cacheCreationTokens)),
      cacheReadTokens: Math.round(n(totals.cacheReadTokens)),
      cost: totalCost,
      sessions: sessionRows.length,
      activeDays: daily.length,
    },
    agents: agentList,
    models: modelList,
    daily,
    monthly,
    pricing,
    highlights: {
      peakDay,
      peakMonth,
      topAgent: agentList[0] || null,
      topModel: modelList[0] || null,
      cacheShare: totalTokens ? round(cacheTokens / totalTokens, 4) : 0,
      cacheSavings: round([...models.values()].reduce((sum, m) => sum + m.cacheSavings, 0)),
      unpricedModels: pricing.unpricedModels,
      estimatedModels: pricing.estimatedModels,
    },
    hourly: null,
    conversation: null,
    claudeExtras: null,
  };
}

export function mergeClaudeExtras(story, claudeExtras) {
  const extras = claudeExtras || null;
  return {
    ...story,
    claudeExtras: extras,
    hourly: buildHourly(extras),
    conversation: buildConversationInsights(extras),
  };
}
