import { describe, expect, it } from 'vitest';
import {
  actualSizeScale,
  clampPan,
  defaultZoomLimits,
  fittedSize,
  initialTransform,
  normalizeRotation,
  panBounds,
  stepIndex,
  wheelFactor,
  zoomTo,
} from './viewerMath';

const stage = { width: 800, height: 600 };
const wide = { width: 1600, height: 600 }; // fits by width: 800 x 300
const geometry = { natural: wide, stage };

describe('fittedSize', () => {
  it('fits by the limiting side', () => {
    expect(fittedSize(wide, stage, 0)).toEqual({ width: 800, height: 300 });
  });

  it('fits a turned picture by its turned size', () => {
    const fitted = fittedSize(wide, stage, 90);
    expect(fitted.height).toBeCloseTo(600);
    expect(fitted.width).toBeCloseTo(600 * (600 / 1600));
  });

  it('is empty before the sizes are known', () => {
    expect(fittedSize({ width: 0, height: 0 }, stage, 0)).toEqual({ width: 0, height: 0 });
  });
});

describe('actualSizeScale', () => {
  it('is the scale that shows one image pixel per screen pixel', () => {
    expect(actualSizeScale(wide, stage, 0)).toBe(2);
    expect(actualSizeScale({ width: 400, height: 300 }, stage, 0)).toBeCloseTo(0.5);
  });
});

describe('panBounds and clampPan', () => {
  it('allows no pan while the picture fits the stage', () => {
    expect(panBounds(wide, stage, { scale: 1, rotate: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('allows the overflow on each side once zoomed', () => {
    // fitted 800x300 at 3x = 2400x900: 800 over the stage width each side... (2400-800)/2
    expect(panBounds(wide, stage, { scale: 3, rotate: 0 })).toEqual({ x: 800, y: 150 });
  });

  it('pulls an offset back inside', () => {
    const next = clampPan(wide, stage, { ...initialTransform, scale: 3, x: 5000, y: -5000 });
    expect(next.x).toBe(800);
    expect(next.y).toBe(-150);
  });
});

describe('zoomTo', () => {
  it('stays inside the limits', () => {
    expect(zoomTo(initialTransform, 100, defaultZoomLimits, geometry).scale).toBe(8);
    expect(zoomTo(initialTransform, 0.1, defaultZoomLimits, geometry).scale).toBe(1);
  });

  it('keeps the point under the pointer where it is', () => {
    const anchor = { x: 100, y: 0 };
    const next = zoomTo(initialTransform, 2, defaultZoomLimits, geometry, anchor);
    // the anchor's image point: (anchor - offset) / scale must not change
    expect((anchor.x - next.x) / next.scale).toBeCloseTo(anchor.x / 1);
  });

  it('resets the pan when it returns to the fitted size', () => {
    const zoomed = zoomTo(initialTransform, 3, defaultZoomLimits, geometry, { x: 200, y: 50 });
    const back = zoomTo(zoomed, 1, defaultZoomLimits, geometry, { x: 200, y: 50 });
    expect(back.x).toBe(0);
    expect(back.y).toBe(0);
  });
});

describe('small helpers', () => {
  it('normalizes rotation', () => {
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(450)).toBe(90);
  });

  it('zooms in on scroll up and out on scroll down', () => {
    expect(wheelFactor(-100)).toBeGreaterThan(1);
    expect(wheelFactor(100)).toBeLessThan(1);
  });

  it('steps through a list, with and without wrapping', () => {
    expect(stepIndex(2, 1, 3, false)).toBe(2);
    expect(stepIndex(2, 1, 3, true)).toBe(0);
    expect(stepIndex(0, -1, 3, true)).toBe(2);
    expect(stepIndex(0, -1, 3, false)).toBe(0);
    expect(stepIndex(0, 1, 0, true)).toBe(0);
  });
});
