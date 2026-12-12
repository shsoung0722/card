import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAutoOrbitPoint,
  computeCardOpticalState,
  getFinishTiltConfig,
  NEUTRAL_OPTICAL_STATE,
} from './cardTilt';

test('returns neutral optical state at exact card center', () => {
  const state = computeCardOpticalState(200, 260, 400, 520);
  assert.equal(state.normX, 0);
  assert.equal(state.normY, 0);
  assert.equal(state.pointerXPercent, 50);
  assert.equal(state.pointerYPercent, 50);
  assert.equal(state.rotateX, 0);
  assert.equal(state.rotateY, 0);
  assert.equal(state.edgeIntensity, 0);
});

test('computes opposing tilt, parallax, and shadow at top-right corner', () => {
  const state = computeCardOpticalState(400, 0, 400, 520, { maxTiltDeg: 12 });
  assert.equal(state.normX, 1);
  assert.equal(state.normY, -1);
  assert.equal(state.rotateY, 12);
  assert.equal(state.rotateX, 12);
  assert.ok(state.mediaX < 0, 'media parallax shifts opposite pointer X');
  assert.ok(state.foregroundX > 0, 'foreground parallax follows pointer X');
  assert.ok(state.shadowX < 0, 'drop shadow shifts away from cursor light');
  assert.equal(state.edgeIntensity, 1);
});

test('clamps out-of-bounds coordinates safely within card extents', () => {
  const state = computeCardOpticalState(-150, 999, 400, 520, { maxTiltDeg: 10 });
  assert.equal(state.pointerXPercent, 0);
  assert.equal(state.pointerYPercent, 100);
  assert.equal(state.rotateY, -10);
  assert.equal(state.rotateX, -10);
});

test('returns neutral fallback when card dimensions are zero or negative', () => {
  assert.deepEqual(computeCardOpticalState(50, 50, 0, 500), NEUTRAL_OPTICAL_STATE);
  assert.deepEqual(computeCardOpticalState(50, 50, 400, -10), NEUTRAL_OPTICAL_STATE);
});

test('respects reducedMotion by zeroing rotations and parallax while retaining light position', () => {
  const state = computeCardOpticalState(360, 100, 400, 500, { reducedMotion: true });
  assert.equal(state.rotateX, 0);
  assert.equal(state.rotateY, 0);
  assert.equal(state.mediaX, 0);
  assert.equal(state.foregroundY, 0);
  assert.equal(state.pointerXPercent, 90);
  assert.equal(state.pointerYPercent, 20);
});

test('auto-orbit point always stays inside card bounds and oscillates smoothly', () => {
  const w = 400;
  const h = 520;
  const p0 = computeAutoOrbitPoint(0, w, h);
  assert.equal(p0.x, 200);
  assert.equal(p0.y, 260);

  for (let t = 0; t < 12; t += 0.35) {
    const pt = computeAutoOrbitPoint(t, w, h);
    assert.ok(pt.x >= 0 && pt.x <= w);
    assert.ok(pt.y >= 0 && pt.y <= h);
  }
});

test('auto-orbit phaseOffset staggers companion cards while staying within bounds', () => {
  const w = 400;
  const h = 520;
  const primary = computeAutoOrbitPoint(0, w, h, 0);
  const companion = computeAutoOrbitPoint(0, w, h, 1.35);
  assert.notEqual(companion.x, primary.x);
  assert.ok(companion.x >= 0 && companion.x <= w);
  assert.ok(companion.y >= 0 && companion.y <= h);
});

test('each hover finish provides distinct tactile intensity parameters', () => {
  const prism = getFinishTiltConfig('prism');
  const crystal = getFinishTiltConfig('crystal');
  const velvet = getFinishTiltConfig('velvet');
  assert.ok((crystal.maxTiltDeg ?? 0) > (prism.maxTiltDeg ?? 0));
  assert.ok((prism.maxTiltDeg ?? 0) > (velvet.maxTiltDeg ?? 0));
});
