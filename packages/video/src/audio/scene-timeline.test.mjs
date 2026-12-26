import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WRAPPED_SCENE_TIMELINE,
  assertTimelineIntegrity,
  buildAudioTimeline,
  msToFrame,
  WRAPPED_TOTAL_DURATION_MS,
} from './index.mjs';

test('scene timeline is contiguous and ends at 56s', () => {
  assert.doesNotThrow(() => assertTimelineIntegrity());
  const last = WRAPPED_SCENE_TIMELINE.at(-1);
  assert.equal(last.endMs, WRAPPED_TOTAL_DURATION_MS);
});

test('buildAudioTimeline aligns SFX to scene starts', () => {
  const { sfx, scenes } = buildAudioTimeline({ fps: 60 });
  const sceneStarts = new Set(scenes.map((s) => s.startMs));
  const enterMarkers = sfx.filter((m) => m.id.startsWith('sfx-scene-enter-'));
  assert.equal(enterMarkers.length, scenes.length);
  for (const m of enterMarkers) {
    assert.ok(sceneStarts.has(m.atMs), `marker ${m.id} at ${m.atMs}`);
  }
});

test('msToFrame at 60fps for first scene boundary', () => {
  assert.equal(msToFrame(3_000), 180);
});