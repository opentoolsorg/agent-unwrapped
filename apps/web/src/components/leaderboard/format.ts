const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('en-US');

export function formatTokens(value: number): string {
  return compact.format(value);
}

export function formatCount(value: number): string {
  return whole.format(value);
}

export function formatDays(value: number): string {
  return `${whole.format(value)} ${value === 1 ? 'day' : 'days'}`;
}

export function formatCost(value: number): string {
  if (value >= 10_000) return `$${compact.format(value)}`;
  return `$${whole.format(Math.round(value))}`;
}

const AGENT_LABELS: Record<string, string> = {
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

export function agentLabel(id: string): string {
  return Object.hasOwn(AGENT_LABELS, id) ? AGENT_LABELS[id] : id;
}
