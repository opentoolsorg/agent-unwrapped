import { nightShareFromHourCounts } from './hourly.mjs';

function n(value) {
  return Number.isFinite(value) ? value : 0;
}

function round(value, digits = 4) {
  const scale = 10 ** digits;
  return Math.round(n(value) * scale) / scale;
}

const EMPTY_PHRASES = {
  please: 0,
  thanks: 0,
  stillBroken: 0,
  swears: 0,
  sorry: 0,
  why: 0,
};

/**
 * Deterministic conversation summary for story and video scenes (no LLM).
 */
export function buildConversationInsights(claudeExtras) {
  if (!claudeExtras || typeof claudeExtras !== 'object') return null;

  const prompts = n(claudeExtras.prompts);
  const promptWords = n(claudeExtras.promptWords);
  const interrupts = n(claudeExtras.interrupts);
  const rejections = n(claudeExtras.rejections);
  const interactions = Math.max(1, prompts + interrupts);

  const phrases = { ...EMPTY_PHRASES, ...(claudeExtras.phrases || {}) };
  for (const key of Object.keys(EMPTY_PHRASES)) phrases[key] = n(phrases[key]);

  const politeHits = phrases.please + phrases.thanks + phrases.sorry;
  const hourCounts = Array.isArray(claudeExtras.hourCounts) ? claudeExtras.hourCounts : [];

  return {
    prompts,
    promptWords,
    avgPromptWords: n(claudeExtras.avgPromptWords),
    medianPromptWords: n(claudeExtras.medianPromptWords),
    claudeWords: n(claudeExtras.claudeWords),
    wordsPerPromptWord: claudeExtras.wordsPerPromptWord == null ? null : n(claudeExtras.wordsPerPromptWord),
    thinkingBlocks: n(claudeExtras.thinkingBlocks),
    catchphrase: claudeExtras.catchphrase || null,
    interrupts,
    rejections,
    steerRate: round((interrupts + rejections) / interactions),
    nightRate: prompts && hourCounts.length
      ? round(nightShareFromHourCounts(hourCounts))
      : 0,
    politeRate: prompts ? round(politeHits / prompts) : 0,
    phrases,
    webSearches: n(claudeExtras.webSearches),
    subagents: n(claudeExtras.subagents),
  };
}