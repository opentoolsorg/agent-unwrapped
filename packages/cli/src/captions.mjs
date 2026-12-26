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

export function archetype(story) {
  const e = story.claudeExtras || {};
  const agents = story.agents?.length || 0;
  const hourCounts = e.hourCounts || [];
  const night = hourCounts.slice(22).concat(hourCounts.slice(0, 5)).reduce((a, b) => a + b, 0);
  if ((e.peakParallel || 0) >= 3) return { name: 'The Orchestrator', line: 'You did not use one agent. You conducted the whole ensemble.' };
  if (agents >= 4) return { name: 'The Polyglot', line: 'Claude, Codex, OpenCode and friends. You pick the right brain for the job.' };
  if (night > (e.prompts || 0) * 0.3 && (e.prompts || 0) > 10) return { name: 'The Night Shift', line: 'Your best shipping hours start when everyone else logs off.' };
  if ((story.highlights?.cacheShare || 0) > 0.7) return { name: 'The Context Hoarder', line: 'Your agents remembered everything. Cache reads did the heavy lifting.' };
  if ((e.avgPromptWords || 0) > 80) return { name: 'The Spec Writer', line: 'You do not prompt. You write tiny product requirements documents.' };
  return { name: 'The Builder', line: 'Heads down, agents on, diffs out.' };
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

/** @deprecated use buildCaptions(story).default */
export function captionFor(story) {
  return buildCaptions(story).default;
}

export function buildCaptions(story) {
  const year = yearOf(story);
  const top = topAgentLabel(story);
  const arch = archetype(story);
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

export const EXPORT_FORMATS = {
  '4x5': {
    aspectRatio: '4:5',
    label: 'feed',
    width: 1080,
    height: 1350,
    cardFile: 'card.png',
    cardSvgFile: 'card.svg',
    cardHtmlFile: 'card.html',
    recommendedCaptions: ['default', 'linkedin', 'instagram'],
  },
  '9x16': {
    aspectRatio: '9:16',
    label: 'portrait',
    width: 1080,
    height: 1920,
    cardFile: 'card-9x16.png',
    cardSvgFile: 'card-9x16.svg',
    cardHtmlFile: 'card-9x16.html',
    slidesDir: 'slides',
    slideWidth: 540,
    slideHeight: 960,
    recommendedCaptions: ['default', 'twitter', 'instagram', 'threads'],
  },
};

export function formatCaptionsFile(story) {
  const caps = buildCaptions(story);
  const lines = [
    '# agent-unwrapped social captions',
    '# Edit before posting. Generated locally — no transcripts uploaded.',
    '',
  ];
  for (const [key, text] of Object.entries(caps)) {
    lines.push(`[${key}]`, text, '');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

export function formatMetadataSidecar(story, formatKey) {
  const format = EXPORT_FORMATS[formatKey];
  const caps = buildCaptions(story);
  const recommended = format.recommendedCaptions || ['default'];
  const captions = Object.fromEntries(recommended.map((k) => [k, caps[k] ?? caps.default]));
  const payload = {
    version: 1,
    generatedAt: story.generatedAt || new Date().toISOString(),
    demo: Boolean(story.demo),
    aspectRatio: format.aspectRatio,
    label: format.label,
    width: format.width,
    height: format.height,
    assets: {
      card: format.cardFile,
      cardSvg: format.cardSvgFile,
    },
    captions,
    recommendedCaptions: recommended,
  };
  if (format.slidesDir) {
    payload.assets.slidesDir = format.slidesDir;
    payload.slideWidth = format.slideWidth;
    payload.slideHeight = format.slideHeight;
  }
  return `${JSON.stringify(payload, null, 2)}\n`;
}