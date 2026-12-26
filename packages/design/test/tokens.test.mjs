import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import tokens from '../src/tokens.json' with { type: 'json' };
import {
  agentColor,
  brandGradient,
  chartPalette,
  heatmapScale,
  stageBackground,
} from '../src/index.mjs';
import { storyRootBlock, toCssCustomProperties, toCssRootBlock } from '../src/css.mjs';
import {
  getSafeArea,
  getVideoFormat,
  msToFrames,
  videoTheme,
} from '../src/video.mjs';

describe('@agent-unwrapped/design tokens', () => {
  it('matches the story template accent colors', () => {
    assert.equal(tokens.color.hot, '#ff4d9d');
    assert.equal(tokens.color.lime, '#b7ff4d');
    assert.equal(tokens.color.cyan, '#52e5ff');
    assert.equal(tokens.color.background, '#080812');
  });

  it('defines portrait and feed video formats', () => {
    assert.deepEqual(getVideoFormat('portrait'), {
      id: 'portrait',
      label: 'Portrait 9:16',
      width: 1080,
      height: 1920,
      aspectRatio: '9:16',
    });
    assert.equal(getVideoFormat('feed').height, 1350);
    assert.deepEqual(getSafeArea('portrait'), { top: 120, right: 72, bottom: 160, left: 72 });
  });

  it('exports CSS custom properties and story aliases', () => {
    const flat = toCssCustomProperties();
    assert.match(flat['--aw-color-hot'], /^#/);
    assert.ok(Object.keys(flat).length > 40);
    assert.match(storyRootBlock(), /--hot: #ff4d9d/);
    assert.match(toCssRootBlock(), /color-scheme: dark/);
  });

  it('exposes chart, agent, and motion helpers', () => {
    assert.equal(chartPalette().length, 6);
    assert.equal(heatmapScale().length, 5);
    assert.equal(agentColor('codex'), '#10a37f');
    assert.equal(agentColor('unknown'), tokens.color.agents.default);
    assert.match(brandGradient(), /linear-gradient\(90deg/);
    assert.match(stageBackground(), /radial-gradient/);
    assert.equal(msToFrames(1000), 60);
    assert.ok(videoTheme().color.chart.length >= 6);
  });

  it('rejects unknown video format', () => {
    assert.throws(() => getVideoFormat('square'), /Unknown video format/);
  });
});