export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>'"]/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case "'":
        return '&#39;';
      case '"':
        return '&quot;';
      default:
        return ch;
    }
  });
}

export function compactNumber(n: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(
    n || 0,
  );
}

export function formatMoney(n: number): string {
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: n >= 100 ? 0 : 2,
  }).format(n || 0);
}

export function agentLabel(id: string): string {
  const labels: Record<string, string> = {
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
  return labels[id] || id;
}