const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);

const money = (n) =>
  new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n || 0);

/** @param {Record<string, unknown>} story */
export function storyToInputProps(story) {
  const year = new Date(story.generatedAt || Date.now()).getFullYear();
  const agents = story.agents?.length || 0;
  const active = story.totals?.activeDays || 0;
  const cache = Math.round((story.highlights?.cacheShare || 0) * 100);
  return {
    year,
    tokensLabel: compact(story.totals?.tokens),
    costLabel: money(story.totals?.cost),
    agents,
    activeDays: active,
    cachePercent: cache,
    topAgent: story.highlights?.topAgent?.id || 'your agents',
    tagline: 'npx agent-unwrapped',
  };
}