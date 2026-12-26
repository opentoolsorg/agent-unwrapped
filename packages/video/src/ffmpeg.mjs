import { spawnSync } from 'node:child_process';

export function ffmpegAvailable() {
  const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  return probe.status === 0;
}

/** @returns {string} ffmpeg version line */
export function requireFfmpeg() {
  if (!ffmpegAvailable()) {
    throw new Error(
      'FFmpeg is required for MP4 export. Install ffmpeg and ensure it is on your PATH (https://ffmpeg.org/download.html).',
    );
  }
  const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const firstLine = probe.stdout?.split('\n')[0]?.trim();
  return firstLine || 'ffmpeg';
}