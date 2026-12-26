import { existsSync, readFileSync, statSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';

// Grouping checkouts by their git origin follows the approach in the MIT-licensed
// codeburn project (https://github.com/getagentseal/codeburn).

/** @typedef {{ key: string, name: string }} Project */

const MARKERS = ['package.json', 'pyproject.toml', 'Cargo.toml', 'go.mod', 'pom.xml', 'build.gradle', 'requirements.txt', 'deno.json'];

/** Folders that people keep projects in. They are never a project themselves. */
const CONTAINERS = new Set([
  'code', 'coding', 'desktop', 'dev', 'developer', 'development', 'documents', 'downloads', 'git', 'github',
  'github.com', 'gitlab', 'oss', 'personal', 'projects', 'repos', 'repositories', 'source', 'src', 'work', 'workspace', 'workspaces',
]);

const TEMP_FOLDERS = [tmpdir(), '/tmp', '/private/tmp', '/var/folders', '/private/var/folders'];

const AGENT_WORKTREES = '/.claude/worktrees/';

function normalize(path) {
  return String(path || '').replace(/\\/g, '/').replace(/\/+$/, '');
}

function parentOf(dir) {
  const slash = dir.lastIndexOf('/');
  return slash > 0 ? dir.slice(0, slash) : '';
}

function baseName(dir) {
  return dir.slice(dir.lastIndexOf('/') + 1);
}

function isInside(dir, root) {
  return dir === root || dir.startsWith(`${root}/`);
}

/** The shared git folder of a checkout. A worktree has a `.git` file that points to it. */
function gitFolder(checkout) {
  const dotGit = `${checkout}/.git`;
  if (statSync(dotGit).isDirectory()) return dotGit;
  const target = readFileSync(dotGit, 'utf8').match(/^gitdir:\s*(.+?)\s*$/m)?.[1];
  if (!target) return null;
  const folder = normalize(/^(\/|[a-zA-Z]:)/.test(target) ? target : `${checkout}/${target}`);
  return folder.replace(/\/worktrees\/[^/]+$/, '');
}

function originPath(folder) {
  const config = readFileSync(`${folder}/config`, 'utf8');
  const section = config.split(/^\s*\[/m).find((part) => /^remote "origin"\]/.test(part));
  const url = section?.match(/^\s*url\s*=\s*(.+?)\s*$/m)?.[1];
  // Keep only host/owner/repo, because a URL can contain a user name and a password.
  return url?.replace(/^[a-z+]+:\/\//i, '').replace(/^[^/]*@/, '').replace(/:(?=[^/])/, '/').replace(/\/+$/, '').replace(/\.git$/i, '') || null;
}

/** @returns {Project} */
function projectAtCheckout(checkout) {
  try {
    const folder = gitFolder(checkout);
    if (folder) {
      const origin = originPath(folder);
      if (origin) return { key: origin.toLowerCase(), name: baseName(origin) };
      if (baseName(folder) === '.git') return { key: parentOf(folder), name: baseName(parentOf(folder)) };
    }
  } catch {
    // A broken or half-deleted checkout still has a useful folder name.
  }
  return { key: checkout, name: baseName(checkout) };
}

/** Maps folders and files to projects, and remembers each folder it has checked. */
export function createProjectResolver({ home = homedir(), tempFolders = TEMP_FOLDERS } = {}) {
  const homeDir = normalize(home);
  const tempDirs = tempFolders.map(normalize);
  const cache = new Map();

  function findUp(dir, test) {
    for (let at = dir; at && at !== homeDir; at = parentOf(at)) if (test(at)) return at;
    return null;
  }

  function namedFolder(dir) {
    if (!isInside(dir, homeDir)) return findUp(dir, (at) => MARKERS.some((marker) => existsSync(`${at}/${marker}`))) || dir;
    const parts = dir.slice(homeDir.length + 1).split('/');
    const index = parts.findIndex((part) => part && !part.startsWith('.') && !CONTAINERS.has(part.toLowerCase()));
    return index < 0 ? null : `${homeDir}/${parts.slice(0, index + 1).join('/')}`;
  }

  function resolve(dir) {
    const checkout = findUp(dir, (at) => existsSync(`${at}/.git`));
    if (checkout) return projectAtCheckout(checkout);
    if (!dir || dir === homeDir || dir.includes('/.claude/') || tempDirs.some((root) => isInside(dir, root))) return null;
    const folder = namedFolder(dir);
    return folder ? { key: folder, name: baseName(folder) } : null;
  }

  /** @returns {Project | null} null for the home folder, temporary folders and agent files */
  function projectOfFolder(path) {
    let dir = normalize(path);
    const worktree = dir.indexOf(AGENT_WORKTREES);
    if (worktree > 0) dir = dir.slice(0, worktree);
    if (!cache.has(dir)) cache.set(dir, resolve(dir));
    return cache.get(dir);
  }

  /** A temporary file belongs to the project where the session runs. */
  function projectOfFile(file, cwd) {
    return projectOfFolder(parentOf(normalize(file))) || projectOfFolder(cwd);
  }

  return { projectOfFolder, projectOfFile };
}
