const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
const money = (n) => new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n || 0);

export function terminalSummary(story) {
  const lines = [];
  lines.push('');
  lines.push(`  agent-unwrapped  ${story.range.days || 0} days, ${story.totals.sessions || 0} sessions`);
  lines.push('');
  const core = [`${compact(story.totals.tokens)} tokens`, `${money(story.totals.cost)} at API prices`];
  if (story.claudeExtras?.hours) core.unshift(`${Math.round(story.claudeExtras.hours)} hours with Claude`);
  lines.push(`  ${core.join('   ')}`);
  const bits = [];
  if (story.highlights.topAgent) bits.push(`top agent: ${story.highlights.topAgent.id}`);
  if (story.highlights.topModel) bits.push(`top model: ${story.highlights.topModel.name}`);
  bits.push(`${story.totals.activeDays} active days`);
  lines.push(`  ${bits.join('   ')}`);
  if (story.claudeExtras?.peakParallel > 1) lines.push(`  ${story.claudeExtras.peakParallel} Claudes at once, at peak   (+${story.claudeExtras.headless || 0} headless runs)`);
  if (story.claudeExtras?.catchphrase) lines.push(`  catchphrase: "${story.claudeExtras.catchphrase.text}" x${story.claudeExtras.catchphrase.count}`);
  lines.push('');
  return lines.join('\n');
}
