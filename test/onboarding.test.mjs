import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  applyOnboardingChoices,
  countClaudeProjects,
  detectAgents,
  resolvePeriod,
} from '../packages/cli/src/onboarding.mjs';
import fixtureReport from '../fixtures/ccusage-report.json' with { type: 'json' };
import { main } from '../lib/cli.mjs';

test('resolvePeriod maps preset ranges to --days', () => {
  const now = new Date('2026-06-15T12:00:00Z');
  assert.deepEqual(resolvePeriod('all', null, now), {});
  assert.deepEqual(resolvePeriod('30', null, now), { days: 30 });
  assert.deepEqual(resolvePeriod('7', null, now), { days: 7 });
  assert.deepEqual(resolvePeriod('custom', '45', now), { days: 45 });
  const year = resolvePeriod('year', null, now);
  assert.ok(year.days >= 165 && year.days <= 167);
  assert.throws(() => resolvePeriod('custom', '0', now));
});

test('applyOnboardingChoices never enables private mode silently', () => {
  const opts = {};
  applyOnboardingChoices(opts, {
    privacy: 'real',
    includedAgents: ['claude'],
    catchphrase: 'include',
    outputs: ['story'],
  });
  assert.equal(opts.private, false);

  applyOnboardingChoices(opts, {
    privacy: 'anonymous',
    includedAgents: ['claude'],
    catchphrase: 'hide',
    outputs: ['story', 'share-card', 'video'],
    videoFormat: 'both',
    includeMusic: false,
    days: 30,
  });
  assert.equal(opts.private, true);
  assert.equal(opts.hideCatchphrase, true);
  assert.equal(opts.export, true);
  assert.equal(opts.noVideo, false);
  assert.equal(opts.days, 30);
  assert.equal(opts.videoFormat, 'both');
  assert.equal(opts.includeMusic, false);
});

test('detectAgents reads ccusage session agents and local Claude projects', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-unwrapped-onboard-detect-'));
  mkdirSync(join(dir, 'projects', 'alpha'), { recursive: true });
  mkdirSync(join(dir, 'projects', 'beta'), { recursive: true });
  const detection = await detectAgents({
    homedir: () => '/nonexistent-home',
    roots: [dir],
    env: {},
    collectCcusage: async () => fixtureReport,
  });
  assert.ok(detection.agents.some((a) => a.id === 'claude'));
  assert.ok(detection.agents.some((a) => a.id === 'codex'));
  assert.equal(detection.projectCount, 2);
  assert.equal(countClaudeProjects([dir]), 2);
});

test('main with --yes skips onboarding hook', async () => {
  let called = false;
  const result = await main(['--demo', '--yes', '--json', '--no-open'], {
    runOnboarding: async () => {
      called = true;
      return { cancelled: false };
    },
  });
  assert.equal(called, false);
  assert.equal(result.exitCode, 0);
});

test('plain interactive run merges onboarding into opts', async () => {
  const calls = [];
  const result = await main([], {
    isInteractive: true,
    runOnboarding: async () => {
      calls.push('onboarding');
      return {
        cancelled: false,
        privacy: 'anonymous',
        includedAgents: ['claude'],
        catchphrase: 'hide',
        outputs: ['story'],
        days: 7,
      };
    },
    collectCcusage: async () => {
      calls.push('collect');
      return {};
    },
    normalizeCcusage: () => ({ totals: {}, agents: [], models: [], daily: [], monthly: [], highlights: {} }),
    readClaudeExtras: async () => null,
    render: () => '<html></html>',
    terminalSummary: () => 'summary\n',
  });
  assert.deepEqual(calls, ['onboarding', 'collect']);
  assert.equal(result.exitCode, 1);
});