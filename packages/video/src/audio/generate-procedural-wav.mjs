#!/usr/bin/env node
/**
 * Generates royalty-free procedural tone placeholders for packages/video/assets/audio/.
 * Run from repo root: node packages/video/src/audio/generate-procedural-wav.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = join(__dirname, '../../assets/audio');
const SAMPLE_RATE = 44_100;

/**
 * @param {number} frequencyHz
 * @param {number} durationSec
 * @param {(t: number, duration: number) => number} envelope
 */
function sineTone(frequencyHz, durationSec, envelope = (t, d) => (t < d * 0.01 ? t / (d * 0.01) : t > d * 0.85 ? (d - t) / (d * 0.15) : 1)) {
  const sampleCount = Math.floor(SAMPLE_RATE * durationSec);
  const samples = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    const t = i / SAMPLE_RATE;
    samples[i] = Math.sin(2 * Math.PI * frequencyHz * t) * envelope(t, durationSec) * 0.35;
  }
  return samples;
}

/** Soft noise burst for whoosh-like placeholder. */
function noiseBurst(durationSec) {
  const sampleCount = Math.floor(SAMPLE_RATE * durationSec);
  const samples = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.sin((Math.PI * t) / durationSec) ** 2;
    samples[i] = (Math.random() * 2 - 1) * env * 0.12;
  }
  return samples;
}

/**
 * @param {Float32Array} samples
 */
function encodeWavPcm16(samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.floor(s * 32767), 44 + i * 2);
  }
  return buffer;
}

/** @param {Float32Array[]} parts */
function concatSamples(parts) {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Float32Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

const ASSETS = {
  'bed-intro-pad.wav': sineTone(110, 6, (t, d) => Math.min(1, t / 0.4) * Math.max(0, 1 - (t - d + 0.8) / 0.8)),
  'bed-main-groove.wav': concatSamples([
    sineTone(220, 2),
    sineTone(277.18, 2),
    sineTone(329.63, 2),
    sineTone(277.18, 2),
  ]),
  'bed-lift-sting.wav': concatSamples([sineTone(440, 0.35), sineTone(554.37, 0.5), sineTone(659.25, 1.2)]),
  'bed-outro-resolve.wav': concatSamples([sineTone(329.63, 2), sineTone(261.63, 3)]),
  'motif-counter-pulse.wav': sineTone(880, 0.15, (t) => Math.exp(-t * 25)),
  'motif-archetype-chime.wav': concatSamples([sineTone(523.25, 0.25), sineTone(783.99, 0.6)]),
  'motif-cta-sparkle.wav': concatSamples([sineTone(1046.5, 0.2), sineTone(1318.5, 0.35)]),
  'sfx-ambient-open.wav': sineTone(82.41, 1.5),
  'sfx-whoosh-soft.wav': noiseBurst(0.35),
  'sfx-tick.wav': sineTone(1200, 0.04, (t) => Math.exp(-t * 80)),
  'sfx-hit-mid.wav': concatSamples([sineTone(196, 0.08, () => 1), sineTone(98, 0.25)]),
  'sfx-shimmer.wav': concatSamples([sineTone(1760, 0.12), sineTone(2093, 0.2), sineTone(2349, 0.3)]),
  'sfx-resolve-pluck.wav': sineTone(392, 0.5, (t) => Math.exp(-t * 4)),
};

await mkdir(AUDIO_DIR, { recursive: true });
for (const [name, samples] of Object.entries(ASSETS)) {
  const path = join(AUDIO_DIR, name);
  await writeFile(path, encodeWavPcm16(samples));
  console.log('wrote', path);
}