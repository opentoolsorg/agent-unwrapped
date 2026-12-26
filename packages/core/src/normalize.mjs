import { WRAPPED_VERSION } from '@agent-unwrapped/shared';
import { buildHourly } from './hourly.mjs';
import { buildConversationInsights } from './conversation-insights.mjs';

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

function mergeModels(target, row, agent) {
  for (const model of row.modelBreakdowns || []) {
    const name = model.modelName || 'unknown';
    const cur = target.get(name) || { name, tokens: 0, cost: 0, agents: new Set() };
    cur.tokens += n(model.inputTokens) + n(model.outputTokens) + n(model.cacheCreationTokens) + n(model.cacheReadTokens);
    cur.cost += n(model.cost);
    if (agent) cur.agents.add(agent);
    target.set(name, cur);
  }
}

function agentRows(row) {
  if (Array.isArray(row.agents) && row.agents.length) return row.agents;
  if (row.agent && row.agent !== 'all') return [row];
  return [];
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

  for (const row of dailyRows) {
    const agentIds = [];
    for (const ar of agentRows(row)) {
      const id = ar.agent || 'unknown';
      agentIds.push(id);
      addTo(agents, id, {
        tokens: n(ar.totalTokens),
        cost: n(ar.totalCost),
        inputTokens: n(ar.inputTokens),
        outputTokens: n(ar.outputTokens),
        cacheCreationTokens: n(ar.cacheCreationTokens),
        cacheReadTokens: n(ar.cacheReadTokens),
      });
      mergeModels(models, ar, id);
    }
    if (!agentIds.length) mergeModels(models, row, row.agent === 'all' ? null : row.agent);
    daily.push({
      date: row.period,
      tokens: n(row.totalTokens),
      cost: round(row.totalCost),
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
    if (!agentsFromDaily.has(id)) {
      if (!agents.has(id)) {
        addTo(agents, id, {
          tokens: n(row.totalTokens),
          cost: n(row.totalCost),
          inputTokens: n(row.inputTokens),
          outputTokens: n(row.outputTokens),
          cacheCreationTokens: n(row.cacheCreationTokens),
          cacheReadTokens: n(row.cacheReadTokens),
        });
      }
      mergeModels(models, row, id);
    }
  }

  const totalTokens = n(totals.totalTokens) || daily.reduce((sum, d) => sum + d.tokens, 0);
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
  })).sort((a, b) => b.tokens - a.tokens);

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
      cost: round(totals.totalCost),
      sessions: sessionRows.length,
      activeDays: daily.length,
    },
    agents: agentList,
    models: modelList,
    daily,
    monthly,
    highlights: {
      peakDay,
      peakMonth,
      topAgent: agentList[0] || null,
      topModel: modelList[0] || null,
      cacheShare: totalTokens ? round(cacheTokens / totalTokens, 4) : 0,
      unpricedModels: totals.unpricedModels || [],
      estimatedModels: totals.estimatedModels || [],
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
