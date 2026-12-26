import type { WrappedStory } from './types';

export type Archetype = { name: string; line: string };

export function archetypeForStory(s: WrappedStory): Archetype {
  const e = (s.claudeExtras || {}) as Record<string, unknown>;
  const agents = s.agents?.length || 0;
  const hourCounts = Array.isArray(e.hourCounts) ? (e.hourCounts as number[]) : [];
  const night = hourCounts.slice(22).concat(hourCounts.slice(0, 5)).reduce((a, b) => a + b, 0);
  const prompts = typeof e.prompts === 'number' ? e.prompts : 0;
  const peakParallel = typeof e.peakParallel === 'number' ? e.peakParallel : 0;
  const avgPromptWords = typeof e.avgPromptWords === 'number' ? e.avgPromptWords : 0;

  if (peakParallel >= 3) {
    return {
      name: 'The Orchestrator',
      line: 'You did not use one agent. You conducted the whole ensemble.',
    };
  }
  if (agents >= 4) {
    return {
      name: 'The Polyglot',
      line: 'Claude, Codex, OpenCode and friends. You pick the right brain for the job.',
    };
  }
  if (night > prompts * 0.3 && prompts > 10) {
    return {
      name: 'The Night Shift',
      line: 'Your best shipping hours start when everyone else logs off.',
    };
  }
  if ((s.highlights?.cacheShare || 0) > 0.7) {
    return {
      name: 'The Context Hoarder',
      line: 'Your agents remembered everything. Cache reads did the heavy lifting.',
    };
  }
  if (avgPromptWords > 80) {
    return {
      name: 'The Spec Writer',
      line: 'You do not prompt. You write tiny product requirements documents.',
    };
  }
  return { name: 'The Builder', line: 'Heads down, agents on, diffs out.' };
}