import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import {
  buildPlatformShareUrl,
  captionsSafeForStory,
  defaultRepoCaptionLine,
  defaultShareUrl,
} from '@agent-unwrapped/shared';
import { buildCaptions, EXPORT_FORMATS } from './captions.mjs';

function openExternal(urlOrPath) {
  const isUrl = /^https?:\/\//i.test(urlOrPath);
  if (process.platform === 'darwin') {
    const args = isUrl ? [urlOrPath] : ['-R', urlOrPath];
    spawn('open', args, { detached: true, stdio: 'ignore' }).unref();
    return;
  }
  if (process.platform === 'win32') {
    const command = isUrl ? 'start' : 'explorer';
    const args = isUrl ? ['', urlOrPath] : [urlOrPath];
    spawn(command, args, { detached: true, stdio: 'ignore', shell: true }).unref();
    return;
  }
  spawn('xdg-open', [urlOrPath], { detached: true, stdio: 'ignore' }).unref();
}

function listExportFiles(exportDir) {
  const paths = [];
  const names = [
    'story.html',
    EXPORT_FORMATS['4x5'].cardFile,
    EXPORT_FORMATS['9x16'].cardFile,
    'wrapped-portrait.mp4',
    'wrapped-feed.mp4',
    'wrapped.mp4',
    'captions.txt',
    'post.txt',
  ];
  for (const name of names) {
    const full = join(exportDir, name);
    if (existsSync(full)) paths.push({ name, path: full });
  }
  return paths;
}

/**
 * @param {object} params
 * @param {object} params.story
 * @param {string} params.exportDir
 * @param {string | null} [params.publishedUrl]
 * @param {{ open?: boolean }} [params.actions]
 * @returns {string}
 */
export function formatShareEndScreen({ story, exportDir, publishedUrl, actions = {} }) {
  const lines = [];
  const shareUrl = publishedUrl || defaultShareUrl();
  const captions = captionsSafeForStory(story, buildCaptions(story));
  const files = listExportFiles(exportDir);

  lines.push('');
  lines.push('  Share your Wrapped');
  lines.push(`  Link: ${shareUrl}`);
  if (!publishedUrl) {
    lines.push(`  (Publish with option 2 or 3 to get a /w/<id> link — until then, sharing uses the repo.)`);
  }
  lines.push('');
  lines.push('  Output files:');
  if (files.length) {
    for (const f of files) lines.push(`    ${f.path}`);
  } else {
    lines.push(`    ${exportDir}`);
  }
  lines.push('');
  lines.push('  Post text (edit captions.txt before sharing):');
  lines.push(`    ${captions.twitter.replace(/\n/g, ' ')}`);
  lines.push('');
  lines.push('  Open share intents (attach wrapped-portrait.mp4 / card.png yourself on X & LinkedIn):');

  const platforms = [
    ['X', 'twitter', captions.twitter],
    ['LinkedIn', 'linkedin', captions.linkedin],
    ['Threads', 'threads', captions.threads],
    ['Bluesky', 'bluesky', captions.bluesky],
    ['Reddit', 'reddit', captions.default],
  ];

  for (const [label, platform, text] of platforms) {
    const url = buildPlatformShareUrl(platform, { text, url: shareUrl, title: `${story.private ? 'My' : captions.default.slice(0, 80)}` });
    lines.push(`    ${label}: ${url}`);
    if (actions.open === platform) openExternal(url);
  }

  lines.push(`    Copy link: ${shareUrl}`);
  lines.push('');
  lines.push(`  Folder: ${exportDir}`);
  lines.push(`  Reminder: social intents cannot attach local video — upload wrapped-portrait.mp4 and card.png in the post.`);
  lines.push(`  CLI: ${defaultRepoCaptionLine()}`);

  if (actions.open === 'folder') openExternal(exportDir);
  return lines.join('\n');
}

/**
 * Interactive last-screen share menu (TTY only).
 * @param {Parameters<typeof formatShareEndScreen>[0] & { skipInteractive?: boolean }} params
 */
export async function runShareEndScreen(params) {
  const { skipInteractive, ...rest } = params;
  const block = formatShareEndScreen(rest);
  const interactive = !skipInteractive && process.stdin.isTTY && process.stdout.isTTY && !process.env.CI;
  if (!interactive) return block;

  const p = await import('@clack/prompts');
  p.note(
    [
      `Link: ${rest.publishedUrl || defaultShareUrl()}`,
      `Folder: ${rest.exportDir}`,
      'Attach wrapped-portrait.mp4 and card.png when posting to X or LinkedIn.',
    ].join('\n'),
    'Share your Wrapped',
  );

  const captions = captionsSafeForStory(rest.story, buildCaptions(rest.story));
  const shareUrl = rest.publishedUrl || defaultShareUrl();

  for (;;) {
    const choice = await p.select({
      message: 'Last step — share or download',
      options: [
        { value: 'folder', label: 'Open export folder' },
        { value: 'twitter', label: 'Share on X (intent)' },
        { value: 'linkedin', label: 'Share on LinkedIn (intent)' },
        { value: 'threads', label: 'Share on Threads' },
        { value: 'bluesky', label: 'Share on Bluesky' },
        { value: 'reddit', label: 'Share on Reddit' },
        { value: 'copy', label: 'Copy share link' },
        { value: 'done', label: 'Done' },
      ],
    });
    if (p.isCancel(choice) || choice === 'done') break;
    if (choice === 'folder') {
      openExternal(rest.exportDir);
      continue;
    }
    if (choice === 'copy') {
      p.log.message(shareUrl);
      continue;
    }
    const text = captions[choice] || captions.twitter;
    openExternal(buildPlatformShareUrl(choice, { text, url: shareUrl, title: captions.default.slice(0, 80) }));
  }

  return block;
}

export { openExternal };