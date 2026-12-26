import { WRAPPED_VERSION } from '@agent-unwrapped/shared';
import { buildHourly } from './hourly.mjs';
import { buildConversationInsights } from './conversation-insights.mjs';

function lcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

export function demoStory({ now = Date.now(), privateMode = false } = {}) {
  const rand = lcg(2026);
  const end = new Date(now);
  end.setHours(12, 0, 0, 0);
  const daily = [];
  const monthlyMap = new Map();
  for (let i = 83; i >= 0; i--) {
    const d = new Date(end.getTime() - i * 24 * 60 * 60 * 1000);
    if (rand() < 0.22) continue;
    const iso = d.toISOString().slice(0, 10);
    const tokens = Math.round(20_000 + rand() * 280_000 + (d.getDay() === 2 ? 90_000 : 0));
    const cost = tokens / 1_000_000 * (4 + rand() * 8);
    daily.push({ date: iso, tokens, cost: Math.round(cost * 100) / 100, agents: ['claude', ...(rand() > 0.38 ? ['codex'] : []), ...(rand() > 0.72 ? ['opencode'] : [])] });
    const month = iso.slice(0, 7);
    const cur = monthlyMap.get(month) || { month, tokens: 0, cost: 0 };
    cur.tokens += tokens;
    cur.cost += cost;
    monthlyMap.set(month, cur);
  }
  const total = daily.reduce((sum, d) => sum + d.tokens, 0);
  const cost = daily.reduce((sum, d) => sum + d.cost, 0);
  const claudeTokens = Math.round(total * 0.58);
  const codexTokens = Math.round(total * 0.29);
  const openTokens = total - claudeTokens - codexTokens;
  const monthly = [...monthlyMap.values()].map((m) => ({ ...m, cost: Math.round(m.cost * 100) / 100 }));
  const peakDay = daily.reduce((best, d) => (!best || d.tokens > best.tokens ? d : best), null);
  const peakMonth = monthly.reduce((best, m) => (!best || m.tokens > best.tokens ? m : best), null);
  const claudeExtras = {
    filesRead: 318,
    sessions: 141,
    hours: 86.6,
    sessionHours: 138.6,
    parallel: 1.6,
    peakParallel: 4,
    peakParallelAt: now - 9 * 24 * 60 * 60 * 1000,
    streak: { days: 11, end: daily.at(-8)?.date },
    prompts: 1284,
    promptWords: 38_420,
    avgPromptWords: 29.9,
    medianPromptWords: 18,
    claudeWords: 214_500,
    wordsPerPromptWord: 5.58,
    thinkingBlocks: 927,
    catchphrase: { text: 'ok ship it', count: 57 },
    tools: [{ name: 'Edit', count: 930 }, { name: 'Bash', count: 722 }, { name: 'Read', count: 510 }, { name: 'Write', count: 203 }],
    commands: [{ name: 'npm', count: 211 }, { name: 'git', count: 164 }, { name: 'node', count: 118 }],
    linesAdded: 48_210,
    linesRemoved: 17_904,
    files: 412,
    topFile: { name: privateMode ? 'one file' : 'README.md', edits: 49 },
    projects: [
      { name: privateMode ? 'project A' : 'agent-unwrapped', edits: 260, tokens: Math.round(claudeTokens * 0.46), cost: cost * 0.62 * 0.46 },
      { name: privateMode ? 'project B' : 'aicmohq', edits: 138, tokens: Math.round(claudeTokens * 0.33), cost: cost * 0.62 * 0.33 },
      { name: privateMode ? 'project C' : 'jobclaw', edits: 82, tokens: Math.round(claudeTokens * 0.21), cost: cost * 0.62 * 0.21 },
    ],
    projectCount: 3,
    tasks: [
      { name: 'building', count: 488, share: 0.38 },
      { name: 'fixing', count: 321, share: 0.25 },
      { name: 'exploring', count: 218, share: 0.17 },
      { name: 'testing', count: 141, share: 0.11 },
      { name: 'shipping', count: 116, share: 0.09 },
    ],
    firstTryRate: 0.81,
    subagents: 74,
    headless: 132,
    interrupts: 91,
    rejections: 24,
    webSearches: 143,
    activeDays: 45,
    hourCounts: [8, 5, 2, 1, 0, 0, 0, 2, 9, 25, 42, 55, 48, 39, 45, 51, 48, 42, 38, 49, 62, 74, 51, 23],
    weekdays: [40, 88, 97, 91, 84, 70, 31],
    peakHour: 15,
    busiestDay: { day: peakDay?.date || daily.at(-1)?.date, hours: 6.4 },
    latestNight: now - 9 * 24 * 60 * 60 * 1000,
    phrases: { please: 120, thanks: 88, stillBroken: 34, swears: 12, sorry: 41, why: 19 },
  };

  return {
    version: WRAPPED_VERSION,
    demo: true,
    generatedAt: now,
    private: privateMode,
    range: { first: Date.parse(`${daily[0].date}T00:00:00Z`), last: Date.parse(`${daily.at(-1).date}T00:00:00Z`), days: 84 },
    totals: {
      tokens: total,
      inputTokens: Math.round(total * 0.11),
      outputTokens: Math.round(total * 0.08),
      cacheCreationTokens: Math.round(total * 0.09),
      cacheReadTokens: Math.round(total * 0.72),
      cost: Math.round(cost * 100) / 100,
      sessions: 214,
      activeDays: daily.length,
    },
    agents: [
      { id: 'claude', tokens: claudeTokens, cost: cost * 0.62, sessions: 141, share: claudeTokens / total },
      { id: 'codex', tokens: codexTokens, cost: cost * 0.27, sessions: 55, share: codexTokens / total },
      { id: 'opencode', tokens: openTokens, cost: cost * 0.11, sessions: 18, share: openTokens / total },
    ],
    models: [
      { name: 'claude-sonnet-4-20250514', tokens: Math.round(total * 0.42), cost: cost * 0.45, agents: ['claude', 'opencode'] },
      { name: 'gpt-5-codex', tokens: codexTokens, cost: cost * 0.27, agents: ['codex'] },
      { name: 'claude-opus-4-20250514', tokens: Math.round(total * 0.16), cost: cost * 0.17, agents: ['claude'] },
      { name: 'qwen3-coder', tokens: Math.round(total * 0.13), cost: cost * 0.11, agents: ['opencode'] },
    ],
    daily,
    monthly,
    highlights: { peakDay, peakMonth, topAgent: { id: 'claude', tokens: claudeTokens }, topModel: { name: 'claude-sonnet-4-20250514' }, cacheShare: 0.72, cacheSavings: Math.round(cost * 3.4), unpricedModels: [], estimatedModels: [] },
    hourly: buildHourly(claudeExtras),
    conversation: buildConversationInsights(claudeExtras),
    claudeExtras,
  };
}
