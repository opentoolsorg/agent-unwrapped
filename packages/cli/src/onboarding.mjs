import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import * as p from '@clack/prompts';
import { collectCcusage, defaultRoots, readClaudeExtras } from '@agent-unwrapped/collectors';
import { askLeaderboard } from './leaderboard.mjs';

export const AGENT_LABELS = {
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

const LOCAL_AGENT_PROBES = [
  { id: 'claude', probe: () => defaultRoots().length > 0 },
  { id: 'codex', probe: (home) => existsSync(join(home, '.codex')) || existsSync(join(home, '.config', 'codex')) },
  { id: 'opencode', probe: (home) => existsSync(join(home, '.config', 'opencode')) || existsSync(join(home, '.local', 'share', 'opencode')) },
  { id: 'gemini', probe: (home) => existsSync(join(home, '.gemini')) },
  { id: 'amp', probe: (home) => existsSync(join(home, '.amp')) },
  { id: 'cline', probe: (home) => existsSync(join(home, '.cline')) },
  { id: 'goose', probe: (home) => existsSync(join(home, '.config', 'goose')) },
];

function agentIdsFromCcusage(report) {
  const ids = new Set();
  for (const row of report?.session || []) {
    if (row.agent && row.agent !== 'all') ids.add(row.agent);
  }
  for (const row of report?.daily || []) {
    for (const ar of row.agents || []) {
      if (ar.agent && ar.agent !== 'all') ids.add(ar.agent);
    }
    for (const id of row.metadata?.agents || []) {
      if (id && id !== 'all') ids.add(id);
    }
  }
  return [...ids];
}

export function countClaudeProjects(roots = defaultRoots()) {
  const names = new Set();
  for (const root of roots) {
    const projectsDir = join(root, 'projects');
    try {
      for (const entry of readdirSync(projectsDir, { withFileTypes: true })) {
        if (entry.isDirectory()) names.add(entry.name);
      }
    } catch {}
  }
  return names.size;
}

export async function detectAgents(deps = {}) {
  const home = deps.homedir || homedir();
  const ids = new Set();
  for (const { id, probe } of LOCAL_AGENT_PROBES) {
    try {
      if (probe(home)) ids.add(id);
    } catch {}
  }
  try {
    const collect = deps.collectCcusage || collectCcusage;
    const report = await collect({ offline: true, ...(deps.days ? { days: deps.days } : {}) });
    for (const id of agentIdsFromCcusage(report)) ids.add(id);
  } catch {}
  const projectCount = countClaudeProjects(deps.roots || defaultRoots(deps.env));
  const agents = [...ids].sort().map((id) => ({ id, label: AGENT_LABELS[id] || id }));
  return { agents, projectCount };
}

export function resolvePeriod(choice, customDays, now = new Date()) {
  if (choice === 'all') return {};
  if (choice === 'year') {
    const start = new Date(now.getFullYear(), 0, 1);
    const days = Math.max(1, Math.ceil((now - start) / (24 * 60 * 60 * 1000)) + 1);
    return { days };
  }
  if (choice === '30') return { days: 30 };
  if (choice === '7') return { days: 7 };
  if (choice === 'custom') {
    const n = Number(customDays);
    if (!Number.isFinite(n) || n <= 0) throw new Error('Custom period must be a positive number of days');
    return { days: Math.floor(n) };
  }
  return {};
}

export function applyOnboardingChoices(opts, choices) {
  if (choices.days != null) opts.days = choices.days;
  opts.private = choices.privacy === 'anonymous';
  if (choices.includedAgents?.length) opts.includedAgents = [...choices.includedAgents];
  opts.hideCatchphrase = choices.catchphrase === 'hide';
  const outputs = choices.outputs || ['story'];
  opts.export = outputs.includes('share-card') || outputs.includes('captions') || outputs.includes('video');
  opts.noVideo = !outputs.includes('video');
  if (choices.videoFormat) opts.videoFormat = choices.videoFormat;
  if (choices.includeMusic != null) opts.includeMusic = choices.includeMusic;
  if (choices.leaderboardName !== undefined) opts.leaderboardName = choices.leaderboardName;
  return opts;
}

function agentMultiselectOptions(agents) {
  const ids = agents.length ? agents.map((a) => a.id) : ['claude', 'codex', 'opencode'];
  return ids.map((id) => ({ value: id, label: AGENT_LABELS[id] || id }));
}

function detectionSummaryLines(detection) {
  const lines = [];
  if (detection.agents.length) {
    for (const a of detection.agents) lines.push(`✓ ${a.label} detected`);
  } else {
    lines.push('○ No agent usage detected yet (you can still continue or try --demo)');
  }
  if (detection.projectCount > 0) {
    lines.push(`✓ ${detection.projectCount} project${detection.projectCount === 1 ? '' : 's'} discovered`);
  }
  return lines;
}

async function promptCatchphrase(deps, period) {
  try {
    const reader = deps.readClaudeExtras || readClaudeExtras;
    const extras = await reader({ days: period.days });
    const phrase = extras?.catchphrase;
    if (!phrase?.text) return null;
    p.note(`“${phrase.text}” · repeated ${phrase.count}×`, 'Catchphrase preview');
    const choice = await p.select({
      message: 'Include your catchphrase in the story?',
      options: [
        { value: 'include', label: 'Yes, include it' },
        { value: 'hide', label: 'Hide it' },
      ],
    });
    if (p.isCancel(choice)) return p.isCancel(choice);
    return choice;
  } catch {
    return 'include';
  }
}

export async function runOnboarding(deps = {}) {
  const prompt = deps.prompts || p;
  const isCancel = deps.isCancel || p.isCancel;
  const cancel = deps.cancel || p.cancel;

  prompt.intro('✦ AGENT WRAPPED\nEvery session tells a story. Let\'s find yours.');

  const detection = await detectAgents(deps);
  prompt.note(detectionSummaryLines(detection).join('\n'), 'Agent detection');

  const agentOptions = agentMultiselectOptions(detection.agents);
  const includedAgents = await prompt.multiselect({
    message: 'Which agents should we include?',
    options: agentOptions,
    initialValues: agentOptions.map((o) => o.value),
    required: true,
  });
  if (isCancel(includedAgents)) {
    cancel('Onboarding cancelled.');
    return { cancelled: true };
  }

  const periodChoice = await prompt.select({
    message: 'Which time period?',
    options: [
      { value: 'all', label: 'All time' },
      { value: 'year', label: 'This year' },
      { value: '30', label: 'Last 30 days' },
      { value: '7', label: 'Last 7 days' },
      { value: 'custom', label: 'Custom range (days)' },
    ],
  });
  if (isCancel(periodChoice)) {
    cancel('Onboarding cancelled.');
    return { cancelled: true };
  }

  let customDays;
  if (periodChoice === 'custom') {
    customDays = await prompt.text({
      message: 'How many days back?',
      placeholder: '90',
      validate: (value) => {
        const n = Number(String(value).trim());
        if (!Number.isFinite(n) || n <= 0) return 'Enter a positive number';
      },
    });
    if (isCancel(customDays)) {
      cancel('Onboarding cancelled.');
      return { cancelled: true };
    }
  }

  let period;
  try {
    period = resolvePeriod(periodChoice, customDays, deps.now ? new Date(deps.now) : new Date());
  } catch (error) {
    cancel(error.message);
    return { cancelled: true };
  }

  const privacy = await prompt.select({
    message: 'How should we show project names?',
    options: [
      { value: 'real', label: 'Yes — use real project names' },
      { value: 'choose', label: 'Let me choose projects (coming soon — names stay visible for now)' },
      { value: 'anonymous', label: 'Keep everything anonymous' },
    ],
  });
  if (isCancel(privacy)) {
    cancel('Onboarding cancelled.');
    return { cancelled: true };
  }

  const catchphrase = await promptCatchphrase(deps, period);
  if (isCancel(catchphrase)) {
    cancel('Onboarding cancelled.');
    return { cancelled: true };
  }

  const outputs = await prompt.multiselect({
    message: 'What should we generate?',
    options: [
      { value: 'story', label: 'Interactive story', hint: 'always recommended' },
      { value: 'video', label: 'Cinematic video', hint: 'scaffold only in this release' },
      { value: 'share-card', label: 'Share card' },
      { value: 'captions', label: 'Social media captions' },
    ],
    initialValues: ['story', 'share-card', 'captions'],
    required: true,
  });
  if (isCancel(outputs)) {
    cancel('Onboarding cancelled.');
    return { cancelled: true };
  }

  let videoFormat;
  let includeMusic;
  if (outputs.includes('video')) {
    videoFormat = await prompt.select({
      message: 'Video format',
      options: [
        { value: 'portrait', label: 'Portrait 9:16' },
        { value: 'feed', label: 'Feed 4:5' },
        { value: 'both', label: 'Both' },
      ],
    });
    if (isCancel(videoFormat)) {
      cancel('Onboarding cancelled.');
      return { cancelled: true };
    }
    includeMusic = await prompt.confirm({
      message: 'Include original music in the video?',
      initialValue: true,
    });
    if (isCancel(includeMusic)) {
      cancel('Onboarding cancelled.');
      return { cancelled: true };
    }
  }

  const leaderboardName = process.env.CI ? null : await (deps.askLeaderboard || askLeaderboard)(deps);

  prompt.outro('Got it — generating your wrapped locally…');

  return {
    cancelled: false,
    includedAgents,
    privacy,
    catchphrase: catchphrase || 'include',
    outputs,
    videoFormat,
    includeMusic,
    leaderboardName,
    ...period,
  };
}