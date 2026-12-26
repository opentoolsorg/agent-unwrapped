import { classifyArchetype } from './archetype.mjs';

const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
const money = (n) => new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n || 0);

const AGENT_LABELS = {
  claude: 'Claude Code',
  codex: 'Codex',
  opencode: 'OpenCode',
  amp: 'Amp',
  gemini: 'Gemini CLI',
  copilot: 'Copilot CLI',
  cline: 'Cline',
  goose: 'Goose',
  kilo: 'Kilo',
  kimi: 'Kimi',
  qwen: 'Qwen',
  grok: 'Grok',
};

export function agentLabel(id) {
  return AGENT_LABELS[id] || id || 'AI agents';
}

function yearOf(story) {
  return new Date(story.generatedAt || Date.now()).getFullYear();
}

function agentCountPhrase(story) {
  const n = story.agents?.length || 0;
  return `${n} coding agent${n === 1 ? '' : 's'}`;
}

function topAgentLabel(story) {
  return agentLabel(story.highlights?.topAgent?.id);
}

export function buildCaptions(story) {
  const year = yearOf(story);
  const top = topAgentLabel(story);
  const arch = classifyArchetype(story);
  const tokens = compact(story.totals?.tokens);
  const cost = money(story.totals?.cost);
  const agents = agentCountPhrase(story);
  const activeDays = story.totals?.activeDays || 0;
  const cache = Math.round((story.highlights?.cacheShare || 0) * 100);

  const defaultCaption = `My ${year} agent-unwrapped: ${tokens} tokens across ${agents}, led by ${top}. ${cost} at API prices. I am ${arch.name}.`;

  return {
    default: defaultCaption,
    twitter: `${arch.name} energy. ${tokens} tokens · ${top} · ${cost}. My ${year} coding agents, unwrapped. npx agent-unwrapped`,
    linkedin: `I wrapped my ${year} AI coding agent usage.\n\n${tokens} tokens across ${agents}\n${activeDays} active days · ${cache}% cache hit rate\nTop agent: ${top}\nEstimated API cost: ${cost}\n\nArchetype: ${arch.name} — ${arch.line}\n\nComputed locally with agent-unwrapped (no transcripts uploaded).`,
    instagram: `${arch.name} ✦ ${tokens} tokens · ${top}\n${cost} at API prices · ${activeDays} active days\n\n#AI #CodingAgents #DevTools #Wrapped${year}`,
    threads: `${tokens} tokens. ${agents}. Mostly ${top}.\nI'm ${arch.name}. What's your agent archetype?\n\nnpx agent-unwrapped`,
    bluesky: `${year} agent-unwrapped: ${tokens} tokens, ${top}, ${cost}. ${arch.name}. Built with npx agent-unwrapped — runs locally.`,
  };
}

/** Build captions from a public recap headline when full story JSON is unavailable. */
export function buildCaptionsFromHeadline(entry) {
  return buildCaptions({
    generatedAt: entry.updatedAt || Date.now(),
    totals: {
      tokens: entry.tokens,
      cost: entry.cost,
      activeDays: entry.activeDays,
      sessions: entry.sessions,
    },
    agents: entry.agents?.length
      ? entry.agents.map((a) => ({ id: a.id, tokens: a.tokens, share: a.tokens / entry.tokens }))
      : [{ id: 'claude', tokens: entry.tokens, share: 1 }],
    highlights: {
      topAgent: entry.agents?.[0] ? { id: [...entry.agents].sort((a, b) => b.tokens - a.tokens)[0].id } : { id: 'claude' },
      cacheShare: 0.5,
    },
    private: false,
    claudeExtras: null,
  });
}