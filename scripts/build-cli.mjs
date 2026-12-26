// Bundles the workspace packages into dist/, so npm users install one package.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

function bundledPackageDirs(inputs) {
  const dirs = new Set();
  for (const input of Object.keys(inputs)) {
    const match = input.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//);
    if (match) dirs.add(match[1]);
  }
  return [...dirs].sort();
}

function licenseNotice(packageDir) {
  const dir = join(root, packageDir);
  const { name, version, license } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const file = readdirSync(dir).find((entry) => /^licen[cs]e/i.test(entry));
  if (!file) throw new Error(`no license file found for bundled package ${name}`);
  return `${name}@${version} (${license})\n\n${readFileSync(join(dir, file), 'utf8').trim()}\n`;
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'template'), { recursive: true });

const { metafile } = await build({
  absWorkingDir: root,
  entryPoints: ['bin/agent-unwrapped.mjs'],
  outfile: 'dist/bin/agent-unwrapped.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  // ccusage runs as a separate process. Video needs Remotion, so it is source-only.
  external: ['ccusage', '@agent-unwrapped/video'],
  metafile: true,
  logLevel: 'warning',
});

// render.mjs reads these at runtime, relative to its own location.
for (const helper of ['projects.mjs', 'soundtrack.mjs']) {
  copyFileSync(join(root, 'packages/story/src', helper), join(dist, 'bin', helper));
}
copyFileSync(join(root, 'packages/story/template/story.html'), join(dist, 'template/story.html'));

const notices = bundledPackageDirs(metafile.inputs).map(licenseNotice);
writeFileSync(join(dist, 'THIRD_PARTY_LICENSES.txt'), notices.join('\n---\n\n'));
console.log(`built dist/ with ${notices.length} bundled third-party packages`);
