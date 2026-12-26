const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatTokens(value: number): string {
  return compact.format(value);
}

export function formatCost(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value);
}

export function formatDays(first: number | null, last: number | null): string {
  if (first == null || last == null) return '—';
  const start = new Date(first).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const end = new Date(last).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  return `${start} – ${end}`;
}

export function agentLabel(id: string): string {
  const labels: Record<string, string> = {
    claude: 'Claude',
    codex: 'Codex',
    opencode: 'OpenCode',
  };
  return labels[id] ?? id;
}