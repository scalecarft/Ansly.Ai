import test from 'node:test';
import assert from 'node:assert/strict';
import { SPRITE_BOXES, VARIANTS } from './config';
import {
  clampQuantity,
  computeDropStartY,
  computeFallEndY,
  computeFlightControlPoint,
  computeFrameMetrics,
  computeMotionBlurUnits,
  computeQuadraticBezierPoint,
  computeSidekickHiddenOffset,
  computeSpritePlacement,
  easings,
  parseHoldParam,
  wrapVariantIndex,
} from './math';

test('sprite sheet main boxes share exact bottom baseline row y + h = 1335', () => {
  for (const key of ['m1', 'm2', 'm3'] as const) {
    const box = SPRITE_BOXES[key];
    assert.equal(box.y + box.h, 1335);
  }
});

test('variants cycle raspberry -> violet -> tangerine with matching sprite keys', () => {
  assert.deepEqual(
    VARIANTS.map((v) => [v.bg, v.name, v.main, v.sidekick]),
    [
      ['#CC6E8F', 'Sunny Gloop', 'm1', 's1'],
      ['#8C78C9', 'Peachy Fuzz', 'm2', 's2'],
      ['#E0915E', 'Cloud Puff', 'm3', 's3'],
    ],
  );
});

test('computeFrameMetrics calculates exact desktop and portrait scales and offsets', () => {
  const desktop = computeFrameMetrics(1440, 900, false);
  assert.equal(desktop.u, 1);
  assert.equal(desktop.frameW, 1440);
  assert.equal(desktop.frameH, 900);
  assert.equal(desktop.frameLeft, 0);
  assert.equal(desktop.frameTop, 0);

  const tallDesktop = computeFrameMetrics(1440, 1200, false);
  assert.equal(tallDesktop.u, 1);
  assert.equal(tallDesktop.frameTop, 150);

  const portrait = computeFrameMetrics(390, 844, true);
  assert.equal(portrait.u, 1);
  assert.equal(portrait.frameW, 390);
  assert.equal(portrait.frameH, 844);
  assert.equal(portrait.frameTop, 0);

  const smallPhone = computeFrameMetrics(320, 568, true);
  assert.ok(Math.abs(smallPhone.u - 568 / 844) < 1e-9);
});

test('computeSpritePlacement places Sunny Gloop centered at 737 with base at 680', () => {
  const m = computeFrameMetrics(1440, 900, false);
  const place = computeSpritePlacement(SPRITE_BOXES.m1, m.mainCx, m.mainBase, m.mainScale, m.u);
  assert.ok(Math.abs(place.left + place.width / 2 - 737) < 1e-6);
  assert.ok(Math.abs(place.top + place.height - 680) < 1e-6);
  assert.ok(Math.abs(place.height - 550) < 1);
  assert.ok(Math.abs(place.bgW - 3504 * 0.453) < 1e-6);
  assert.ok(Math.abs(place.bgH - 2336 * 0.453) < 1e-6);
  assert.ok(Math.abs(place.bgX - -180 * 0.453) < 1e-6);
  assert.ok(Math.abs(place.bgY - -121 * 0.453) < 1e-6);
});

test('drop start and fall end place figures fully outside viewport', () => {
  const m = computeFrameMetrics(1440, 900, false);
  assert.equal(computeDropStartY(m), -720);
  assert.equal(computeFallEndY(m), 980);

  const hiddenSide = computeSidekickHiddenOffset(m);
  assert.equal(hiddenSide.x, 737 - 478);
  assert.equal(hiddenSide.y, (680 - 578) * 0.4);
  assert.equal(hiddenSide.r, 0);
  assert.equal(hiddenSide.s, 0.86);
});

test('easing functions hit 0 at t=0 and 1 at t=1 within float precision', () => {
  for (const fn of Object.values(easings)) {
    assert.ok(Math.abs(fn(0)) < 1e-9);
    assert.ok(Math.abs(fn(1) - 1) < 1e-9);
  }
  assert.ok(easings.land(0.5) > 0.5 && easings.land(0.5) < 1);
});

test('motion blur, bezier curve, quantity clamp, wrapping, and hold param behave properly', () => {
  assert.equal(computeMotionBlurUnits(10), 4.5);
  assert.equal(computeMotionBlurUnits(-100), 12);

  const start = { x: 700, y: 400 };
  const end = { x: 1360, y: 48 };
  const ctrl = computeFlightControlPoint(start, end, 550);
  assert.equal(ctrl.x, 700 + (1360 - 700) * 0.35);
  assert.equal(ctrl.y, 48 - 550 * 0.35);

  const p0 = computeQuadraticBezierPoint(start, ctrl, end, 0);
  const p1 = computeQuadraticBezierPoint(start, ctrl, end, 1);
  assert.deepEqual(p0, start);
  assert.deepEqual(p1, end);

  assert.equal(clampQuantity(0), 1);
  assert.equal(clampQuantity(12), 9);
  assert.equal(clampQuantity(2), 2);

  assert.equal(wrapVariantIndex(0, -1, 3), 2);
  assert.equal(wrapVariantIndex(2, 1, 3), 0);

  assert.equal(parseHoldParam('?hold=500', 2300), 500);
  assert.equal(parseHoldParam('?hold=0', 2300), 0);
  assert.equal(parseHoldParam('?hold=bad', 2300), 2300);
  assert.equal(parseHoldParam('', 2300), 2300);
});
