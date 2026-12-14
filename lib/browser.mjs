import { execFile } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const CANDIDATES = [
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser',
  'microsoft-edge',
  'brave-browser',
];

export function findBrowser(candidates = CANDIDATES, path = process.env.PATH || '') {
  for (const name of candidates) {
    for (const dir of path.split(':')) {
      if (!dir) continue;
      const full = `${dir}/${name}`;
      try {
        accessSync(full, constants.X_OK);
        return full;
      } catch {}
    }
  }
  return null;
}

export async function screenshotFile(browser, url, output, { width = 1080, height = 1350, timeout = 15000 } = {}) {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    '--force-color-profile=srgb',
    '--virtual-time-budget=2500',
    `--window-size=${width},${height}`,
    `--screenshot=${output}`,
    url,
  ];
  if (process.getuid && process.getuid() === 0) args.unshift('--no-sandbox');
  await execFileAsync(browser, args, { timeout, maxBuffer: 1024 * 1024 });
  return output;
}
