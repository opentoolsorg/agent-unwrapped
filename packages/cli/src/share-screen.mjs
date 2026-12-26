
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
    'captions.txt',
  ];
  for (const name of names) {
    const full = join(exportDir, name);
    if (existsSync(full)) paths.push({ name, path: full });
  }
  return paths;
}

export function formatShareEndScreen({ story, exportDir, publishedUrl, actions = {} }) {
  const lines = [];
  const shareUrl = publishedUrl || defaultShareUrl();
  const captions = captionsSafeForStory(story, buildCaptions(story));
  const files = listExportFiles(exportDir);

  lines.push('');
  lines.push('  Your summary is ready');
  lines.push(`  Share · Save image · ↺ Replay`);
  lines.push(`  Link: ${shareUrl}`);
  if (!publishedUrl) {
    lines.push(`  Publish (option 2 or 3) for a /w/<id> link — until then sharing uses the repo.`);
  }
  lines.push('');
  lines.push('  Export folder:');
  for (const f of files) lines.push(`    ${f.path}`);
  lines.push('');
  lines.push(`  Caption (edit captions.txt): ${captions.twitter.replace(/\n/g, ' ')}`);
  lines.push('');
  lines.push('  Share intents (attach wrapped-portrait.mp4 / card.png on X & LinkedIn):');
  for (const [label, platform, text] of [
    ['X', 'twitter', captions.twitter],
    ['LinkedIn', 'linkedin', captions.linkedin],
    ['Threads', 'threads', captions.threads],
    ['Bluesky', 'bluesky', captions.bluesky],
    ['Reddit', 'reddit', captions.default],
    ['WhatsApp', 'whatsapp', captions.twitter],
  ]) {
    const url = buildPlatformShareUrl(platform, { text, url: shareUrl, title: captions.default.slice(0, 80) });
    lines.push(`    ${label}: ${url}`);
    if (actions.open === platform) openExternal(url);
  }
  lines.push(`    Copy link: ${shareUrl}`);
  lines.push(`  Reminder: intent links cannot attach local video — upload files in the post.`);
  lines.push(`  ${defaultRepoCaptionLine()}`);
  if (actions.open === 'folder') openExternal(exportDir);
  if (actions.open === 'replay') openExternal(join(exportDir, 'story.html'));
  return lines.join('\n');
}

export async function runShareEndScreen(params) {
  const { skipInteractive, storyPath, ...rest } = params;
  const block = formatShareEndScreen(rest);
  const interactive = !skipInteractive && process.stdin.isTTY && process.stdout.isTTY && !process.env.CI;
  if (!interactive) return block;

  const p = await import('@clack/prompts');
  const shareUrl = rest.publishedUrl || defaultShareUrl();
  const captions = captionsSafeForStory(rest.story, buildCaptions(rest.story));

  p.note(
    [`Link: ${shareUrl}`, `Folder: ${rest.exportDir}`, 'Share opens platforms · Save opens export folder'].join('\n'),
    'Your summary is ready',
  );

  for (;;) {
    const choice = await p.select({
      message: 'Share your Wrapped',
      options: [
        { value: 'share-menu', label: 'Share (pick a platform)' },
        { value: 'save', label: 'Save image — open export folder' },
        { value: 'replay', label: '↺ Replay — open story.html' },
        { value: 'copy', label: 'Copy share link' },
        { value: 'done', label: 'Done' },
      ],
    });
    if (p.isCancel(choice) || choice === 'done') break;
    if (choice === 'save') {
      openExternal(rest.exportDir);
      continue;
    }
    if (choice === 'replay') {
      openExternal(storyPath || join(rest.exportDir, 'story.html'));
      continue;
    }
    if (choice === 'copy') {
      p.log.message(shareUrl);
      continue;
    }
    if (choice === 'share-menu') {
      const platform = await p.select({
        message: 'Post your link',
        options: [
          { value: 'twitter', label: 'X' },
          { value: 'linkedin', label: 'LinkedIn' },
          { value: 'threads', label: 'Threads' },
          { value: 'bluesky', label: 'Bluesky' },
          { value: 'reddit', label: 'Reddit' },
          { value: 'whatsapp', label: 'WhatsApp' },
        ],
      });
      if (p.isCancel(platform)) continue;
      const text = captions[platform] || captions.twitter;
      openExternal(buildPlatformShareUrl(platform, { text, url: shareUrl, title: captions.default.slice(0, 80) }));
    }
  }

  return block;
}

export { openExternal };