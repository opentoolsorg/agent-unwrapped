import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { startOfDayForDays } from '@agent-unwrapped/core/dates';
import { priceModelUsage } from '@agent-unwrapped/core/pricing';
import { createProjectResolver } from './projects.mjs';
import { recordTool, startTurn, summarizeTasks } from './tasks.mjs';

// Portions of the session-aggregation approach are adapted from the MIT-licensed
// claude-unwrapped project (https://github.com/himanshuSri24/claude-unwrapped).

export const IDLE_MS = 15 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const NOT_A_PROMPT = /^\s*(<command-name>|<command-message>|<local-command|<task-notification>|<system-reminder>|<bash-input>|<bash-stdout>|<user-memory-input>|Caveat:)/;
const INTERRUPTED = /^\[Request interrupted by user/;
const REJECTED = /(doesn't want to proceed with this tool use|user rejected|tool use was rejected)/i;
const SHELL_NOISE = new Set(['cd', 'echo', 'for', 'if', 'while', 'export', 'set', 'true', 'false', 'sleep', 'test', '[', 'then', 'do']);

const PHRASE_PATTERNS = {
  please: /\b(please|pls|plz)\b/i,
  thanks: /\b(thank(s| you)|thx|ty)\b/i,
  stillBroken: /\b(still (not|doesn'?t|isn'?t|broken|failing|wrong)|not working|doesn'?t work|didn'?t work)\b/i,
  swears: /\b(wtf|wth|fuck\w*|shit\w*|damn)\b/i,
  sorry: /\b(sorry|my bad)\b/i,
  why: /^\s*why\b/i,
};

export function defaultRoots(env = process.env, home = homedir()) {
  const roots = [];
  if (env.CLAUDE_CONFIG_DIR) for (const d of env.CLAUDE_CONFIG_DIR.split(/[;,]/)) if (d.trim()) roots.push(d.trim());
  roots.push(join(home, '.claude'));
  return [...new Set(roots)].filter((r) => existsSync(join(r, 'projects')));
}

export function findLogs(roots) {
  const out = [];
  const walk = (dir, subagent) => {
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path, subagent || entry.name === 'subagents');
      else if (entry.name.endsWith('.jsonl')) out.push({ path, subagent });
    }
  };
  for (const root of roots) walk(join(root, 'projects'), false);
  return out;
}

function promptText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return null;
  if (content.some((c) => c && c.type === 'tool_result')) return null;
  const text = content.filter((c) => c && c.type === 'text').map((c) => c.text).join('\n');
  return text || null;
}

function toolResultText(content) {
  if (!Array.isArray(content)) return '';
  let out = '';
  for (const c of content) {
    if (!c || c.type !== 'tool_result') continue;
    if (typeof c.content === 'string') out += c.content;
    else if (Array.isArray(c.content)) for (const x of c.content) if (x && x.type === 'text') out += x.text;
  }
  return out;
}

function lineCount(value) {
  return typeof value === 'string' && value.length ? value.split('\n').length : 0;
}

export function emptyTotals() {
  return {
    files: 0,
    sessions: new Map(),
    lines: new Set(),
    messages: new Set(),
    tools: new Set(),
    toolCounts: {},
    fileEdits: {},
    edits: [],
    work: new Map(),
    linesWritten: 0,
    linesRemoved: 0,
    bashHeads: {},
    slash: {},
    subagentsSpawned: 0,
    webSearches: 0,
    prompts: [],
    interrupts: 0,
    rejections: 0,
    claudeWords: 0,
    thinkingBlocks: 0,
    first: Infinity,
    last: -Infinity,
  };
}

function sessionFor(tot, id, record) {
  let s = tot.sessions.get(id);
  if (!s) {
    s = { id, cwd: null, events: [], prompts: 0, turn: null, headless: false, entrypoint: null };
    tot.sessions.set(id, s);
  }
  if (!s.cwd && typeof record?.cwd === 'string') s.cwd = record.cwd;
  if (!s.entrypoint && typeof record?.entrypoint === 'string') {
    s.entrypoint = record.entrypoint;
    s.headless = record.entrypoint.startsWith('sdk');
  }
  return s;
}

function countProjectWork(tot, record, sid, work) {
  const key = `${sid}\n${record.cwd || ''}`;
  const row = tot.work.get(key) || { sid, cwd: record.cwd, tokens: 0, cost: 0 };
  row.tokens += work.tokens;
  row.cost += work.cost;
  tot.work.set(key, row);
}

function messageWork(message) {
  const usage = {
    inputTokens: message.usage.input_tokens || 0,
    outputTokens: message.usage.output_tokens || 0,
    cacheCreationTokens: message.usage.cache_creation_input_tokens || 0,
    cacheReadTokens: message.usage.cache_read_input_tokens || 0,
  };
  const tokens = Object.values(usage).reduce((sum, value) => sum + value, 0);
  return { tokens, cost: priceModelUsage(message.model || 'unknown', usage).cost };
}

function rankProjects(tot, resolver) {
  const projects = new Map();
  const add = (project, field, value) => {
    if (!project) return;
    const row = projects.get(project.key) || { name: project.name, edits: 0, tokens: 0, cost: 0 };
    row[field] += value;
    projects.set(project.key, row);
  };
  const cwdOf = ({ cwd, sid }) => cwd || tot.sessions.get(sid)?.cwd;
  for (const row of tot.work.values()) {
    const project = resolver.projectOfFolder(cwdOf(row));
    add(project, 'tokens', row.tokens);
    add(project, 'cost', row.cost);
  }
  for (const edit of tot.edits) add(resolver.projectOfFile(edit.file, cwdOf(edit)), 'edits', 1);
  return [...projects.values()].sort((a, b) => b.tokens - a.tokens || b.edits - a.edits);
}

export function ingest(tot, record, { subagent = false, since = 0 } = {}) {
  if (!record || typeof record !== 'object') return;
  const t = record.timestamp ? Date.parse(record.timestamp) : NaN;
  if (Number.isFinite(t) && t < since) return;
  if (typeof record.uuid === 'string') {
    if (tot.lines.has(record.uuid)) return;
    tot.lines.add(record.uuid);
  }
  const sid = record.sessionId;
  if (record.type !== 'user' && record.type !== 'assistant') return;
  if (!Number.isFinite(t) || !sid) return;
  if (t < tot.first) tot.first = t;
  if (t > tot.last) tot.last = t;
  const s = subagent ? null : sessionFor(tot, sid, record);
  if (s) s.events.push(t);
  const msg = record.message || {};

  if (record.type === 'assistant') {
    const id = msg.id || record.uuid;
    if (msg.usage && id && !tot.messages.has(id)) {
      tot.messages.add(id);
      countProjectWork(tot, record, sid, messageWork(msg));
      const st = msg.usage.server_tool_use;
      if (st) tot.webSearches += st.web_search_requests || 0;
    }
    if (!Array.isArray(msg.content)) return;
    for (const c of msg.content) {
      if (!c) continue;
      if (c.type === 'text' && !subagent) tot.claudeWords += String(c.text || '').split(/\s+/).filter(Boolean).length;
      else if (c.type === 'thinking') tot.thinkingBlocks += 1;
      else if (c.type === 'tool_use') {
        const key = c.id || `${id}:${c.name}`;
        if (tot.tools.has(key)) continue;
        tot.tools.add(key);
        const name = c.name || 'unknown';
        tot.toolCounts[name] = (tot.toolCounts[name] || 0) + 1;
        const input = c.input || {};
        if (s?.turn) recordTool(s.turn, name, input);
        if (name === 'Task' || name === 'Agent') tot.subagentsSpawned += 1;
        if ((name === 'Write' || name === 'Edit' || name === 'MultiEdit') && input.file_path) {
          tot.edits.push({ file: input.file_path, cwd: record.cwd, sid });
          tot.fileEdits[input.file_path] = (tot.fileEdits[input.file_path] || 0) + 1;
        }
        if (name === 'Write' && input.file_path) {
          tot.linesWritten += lineCount(input.content);
        } else if ((name === 'Edit' || name === 'MultiEdit') && input.file_path) {
          const edits = Array.isArray(input.edits) ? input.edits : [input];
          for (const edit of edits) {
            tot.linesWritten += lineCount(edit.new_string);
            tot.linesRemoved += lineCount(edit.old_string);
          }
        } else if ((name === 'Bash' || name === 'PowerShell') && typeof input.command === 'string') {
          const head = input.command.trim().replace(/^(cd\s+("[^"]*"|\S+)\s*(&&|;)\s*)+/, '').split(/\s+/)[0];
          if (head && /^[\w.-]+$/.test(head)) tot.bashHeads[head] = (tot.bashHeads[head] || 0) + 1;
        }
      }
    }
    return;
  }

  if (subagent || record.isSidechain) return;
  if (Array.isArray(msg.content) && REJECTED.test(toolResultText(msg.content))) tot.rejections += 1;
  const text = promptText(msg.content);
  if (text == null) return;
  if (/<command-name>\/?[\w:-]+<\/command-name>/.test(text)) return;
  if (INTERRUPTED.test(text)) { tot.interrupts += 1; return; }
  if (record.isMeta || NOT_A_PROMPT.test(text)) return;
  if (s) s.prompts += 1;
  if (s?.headless) return;
  const turn = startTurn();
  if (s) s.turn = turn;
  tot.prompts.push({ t, text, session: sid, turn });
}

export async function readLogFile(tot, file, options = {}) {
  const rl = createInterface({ input: createReadStream(file.path, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line || line[0] !== '{') continue;
    try { ingest(tot, JSON.parse(line), { ...options, subagent: file.subagent }); } catch {}
  }
  tot.files += 1;
}

export async function readClaudeLogs(roots, options = {}) {
  const since = options.since || 0;
  const tot = emptyTotals();
  const logs = findLogs(roots).filter((file) => {
    try { return statSync(file.path).mtimeMs >= since; } catch { return false; }
  });
  for (const file of logs) await readLogFile(tot, file, { since });
  return tot;
}

export function stretches(events) {
  const sorted = [...events].sort((a, b) => a - b);
  const out = [];
  let start = null;
  let prev = null;
  for (const t of sorted) {
    if (prev != null && t - prev > IDLE_MS) { out.push([start, prev]); start = null; }
    if (start == null) start = t;
    prev = t;
  }
  if (start != null) out.push([start, prev]);
  return out;
}

export function unionMs(intervals) {
  const sorted = intervals.filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0]);
  let total = 0;
  let cs = null;
  let ce = null;
  for (const [a, b] of sorted) {
    if (ce == null || a > ce) {
      if (ce != null) total += ce - cs;
      cs = a;
      ce = b;
    } else if (b > ce) ce = b;
  }
  if (ce != null) total += ce - cs;
  return total;
}

export function peakOverlap(intervals) {
  const points = [];
  for (const [a, b] of intervals) if (b > a) points.push([a, 1], [b, -1]);
  points.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  let current = 0;
  let best = 0;
  let at = null;
  for (const [t, delta] of points) {
    current += delta;
    if (current > best) { best = current; at = t; }
  }
  return { count: best, at };
}

const dayKey = (t) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function longestStreak(dayKeys) {
  const days = [...new Set(dayKeys)].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  let bestEnd = null;
  for (const key of days) {
    const t = Date.parse(`${key}T12:00:00`);
    run = prev != null && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1;
    if (run > best) { best = run; bestEnd = key; }
    prev = t;
  }
  return { days: best, end: bestEnd };
}

export function catchphrase(prompts) {
  const counts = new Map();
  for (const prompt of prompts) {
    const key = prompt.text.trim().toLowerCase().replace(/[.!?]+$/, '');
    if (key.length < 2 || key.length > 28) continue;
    if (/[\\/@:#`{}<>\[\]=$]|\d{3,}|https?|\bkey\b|token|password/.test(key)) continue;
    if (!/^[a-z' ,]+$/.test(key)) continue;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  let best = null;
  for (const [text, count] of counts) if (count >= 3 && (!best || count > best.count)) best = { text, count };
  return best;
}

function wordCount(text) {
  return String(text || '').split(/\s+/).filter(Boolean).length;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function baseName(path) {
  return String(path).split(/[\\/]/).filter(Boolean).pop() || path;
}

export function buildClaudeExtras(tot, { privateMode = false, resolver = createProjectResolver() } = {}) {
  const all = [...tot.sessions.values()].filter((s) => s.events.length);
  const mine = all.filter((s) => !s.headless);
  const robots = all.filter((s) => s.headless);
  const myStretches = mine.flatMap((s) => stretches(s.events));
  const allStretches = all.flatMap((s) => stretches(s.events));
  const wallMs = unionMs(myStretches);
  const sessionMs = myStretches.reduce((sum, [a, b]) => sum + b - a, 0);
  const peak = peakOverlap(allStretches);
  const perDayMs = {};
  for (const [a, b] of myStretches) perDayMs[dayKey(a)] = (perDayMs[dayKey(a)] || 0) + (b - a);
  const busiestEntry = Object.entries(perDayMs).sort((x, y) => y[1] - x[1])[0] || null;
  const promptDays = {};
  const hourCounts = Array(24).fill(0);
  const weekdays = Array(7).fill(0);
  const phrases = Object.fromEntries(Object.keys(PHRASE_PATTERNS).map((k) => [k, 0]));
  let latestNight = null;
  for (const prompt of tot.prompts) {
    const key = dayKey(prompt.t);
    promptDays[key] = (promptDays[key] || 0) + 1;
    const d = new Date(prompt.t);
    hourCounts[d.getHours()] += 1;
    weekdays[d.getDay()] += 1;
    for (const [name, re] of Object.entries(PHRASE_PATTERNS)) {
      if (re.test(prompt.text)) phrases[name] += 1;
    }
    const h = d.getHours() + d.getMinutes() / 60;
    const lateness = h < 5 ? h + 24 : h;
    if (lateness >= 23 && (!latestNight || lateness > latestNight.lateness)) {
      latestNight = { t: prompt.t, lateness };
    }
  }
  const peakHour = hourCounts.indexOf(Math.max(...hourCounts));
  const files = Object.entries(tot.fileEdits).sort((a, b) => b[1] - a[1]);
  const topFile = files[0] ? { name: privateMode ? 'one file' : baseName(files[0][0]), edits: files[0][1] } : null;
  let projects = rankProjects(tot, resolver);
  if (privateMode) projects = projects.map((p, i) => ({ ...p, name: `project ${String.fromCharCode(65 + (i % 26))}` }));
  const tools = Object.entries(tot.toolCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  const commands = Object.entries(tot.bashHeads).filter(([name]) => !SHELL_NOISE.has(name)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count]) => ({ name, count }));
  const promptWords = tot.prompts.reduce((sum, p) => sum + wordCount(p.text), 0);
  return {
    filesRead: tot.files,
    sessions: mine.length,
    hours: wallMs / 3.6e6,
    sessionHours: sessionMs / 3.6e6,
    parallel: wallMs ? sessionMs / wallMs : 1,
    peakParallel: peak.count,
    peakParallelAt: peak.at,
    streak: longestStreak(Object.keys(promptDays)),
    prompts: tot.prompts.length,
    promptWords,
    avgPromptWords: tot.prompts.length ? promptWords / tot.prompts.length : 0,
    medianPromptWords: median(tot.prompts.map((p) => wordCount(p.text))),
    claudeWords: tot.claudeWords,
    wordsPerPromptWord: promptWords ? tot.claudeWords / promptWords : null,
    thinkingBlocks: tot.thinkingBlocks,
    catchphrase: catchphrase(tot.prompts),
    tools,
    commands,
    linesAdded: tot.linesWritten,
    linesRemoved: tot.linesRemoved,
    files: files.length,
    topFile,
    projects: projects.slice(0, 6),
    projectCount: projects.length,
    ...summarizeTasks(tot.prompts),
    subagents: tot.subagentsSpawned,
    headless: robots.length,
    interrupts: tot.interrupts,
    rejections: tot.rejections,
    webSearches: tot.webSearches,
    activeDays: Object.keys(promptDays).length,
    hourCounts,
    weekdays,
    peakHour,
    busiestDay: busiestEntry ? { day: busiestEntry[0], hours: busiestEntry[1] / 3.6e6 } : null,
    latestNight: latestNight ? latestNight.t : null,
    phrases,
  };
}

export async function readClaudeExtras(options = {}) {
  const roots = options.roots || options.dirs || defaultRoots();
  if (!roots.length) return null;
  const since = options.since || (options.days ? startOfDayForDays(options.days, options.now ? new Date(options.now) : new Date()).getTime() : 0);
  const raw = await readClaudeLogs(roots, { since });
  if (!raw.files) return null;
  return buildClaudeExtras(raw, { privateMode: Boolean(options.private), resolver: options.resolver });
}
