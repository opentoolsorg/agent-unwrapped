// The keyword rules and the retry rule are adapted from the MIT-licensed
// codeburn project (https://github.com/getagentseal/codeburn).

const KEYWORDS = [
  ['refactoring', /\b(refactor|clean\s*up|rename|reorgani[sz]e|simplify|extract|restructure|migrate)\w*/i],
  ['testing', /\b(tests?|pytest|vitest|jest|coverage|e2e)\b/i],
  ['shipping', /\b(deploy|release|publish|merge|commit|push|pull request|pr)\b/i],
  ['fixing', /\b(fix|bug|error|broken|fail(ing|ed|s)?|crash|debug|not\s+working|wrong)\w*/i],
  ['planning', /\b(plan|brainstorm|strategy|approach|roadmap)\b/i],
  ['building', /\b(add|create|implement|build|feature|scaffold|generate|make|write|design)\b/i],
  ['exploring', /\b(research|investigate|find|check|search|analy[sz]e|review|understand|explain|compare|what|why|how)\b/i],
];

const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const LOOKUP_COMMAND = /^\s*(cat|find|grep|head|ls|rg|sed -n|tail|wc|git (diff|log|show|status))\b/;

export function startTurn() {
  return { tools: 0, planned: false, edited: new Map(), step: 0, lastCheck: 0, retries: 0 };
}

/** Records one tool call. An edit to the same file after a check counts as a retry. */
export function recordTool(turn, name, input) {
  turn.tools += 1;
  turn.step += 1;
  if (name === 'ExitPlanMode' || name === 'EnterPlanMode') turn.planned = true;
  if (SHELL_TOOLS.has(name) && !LOOKUP_COMMAND.test(input.command || '')) turn.lastCheck = turn.step;
  if (EDIT_TOOLS.has(name)) {
    const file = input.file_path || input.notebook_path || '';
    const previous = turn.edited.get(file);
    if (previous && turn.lastCheck > previous) turn.retries += 1;
    turn.edited.set(file, turn.step);
  }
}

export function classifyTask(text, turn) {
  if (turn.planned) return 'planning';
  let best = null;
  for (const [task, pattern] of KEYWORDS) {
    const index = pattern.exec(text)?.index ?? -1;
    if (index >= 0 && (!best || index < best.index)) best = { task, index };
  }
  if (best) return best.task;
  if (turn.edited.size) return 'building';
  return turn.tools ? 'exploring' : 'talking';
}

/** @param {Array<{ text: string, turn: ReturnType<typeof startTurn> }>} prompts */
export function summarizeTasks(prompts) {
  const counts = new Map();
  let edited = 0;
  let firstTry = 0;
  for (const { text, turn } of prompts) {
    const task = classifyTask(text, turn);
    counts.set(task, (counts.get(task) || 0) + 1);
    if (turn.edited.size) {
      edited += 1;
      if (!turn.retries) firstTry += 1;
    }
  }
  return {
    tasks: [...counts].map(([name, count]) => ({ name, count, share: count / prompts.length })).sort((a, b) => b.count - a.count),
    firstTryRate: edited >= 10 ? firstTry / edited : null,
  };
}
