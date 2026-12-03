import { MAX_QTY, MIN_QTY, SHEET_HEIGHT, SHEET_WIDTH, type SpriteBox } from './config';

export type EasingName = 'out3' | 'out4' | 'in2' | 'io3' | 'land' | 'io2' | 'in3s';

export const easings: Record<EasingName, (t: number) => number> = {
  out3: (t) => 1 - Math.pow(1 - t, 3),
  out4: (t) => 1 - Math.pow(1 - t, 4),
  in2: (t) => t * t,
  io3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  land: (t) => 0.55 * Math.sin((t * Math.PI) / 2) + 0.45 * (1 - Math.pow(1 - t, 3)),
  io2: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  in3s: (t) => 1.6 * Math.pow(t, 3) - 0.6 * Math.pow(t, 4),
};

export interface FrameMetrics {
  isPortrait: boolean;
  frameW: number;
  frameH: number;
  u: number;
  frameLeft: number;
  frameTop: number;
  mainCx: number;
  mainBase: number;
  mainScale: number;
  sideCx: number;
  sideBase: number;
  sideScale: number;
}

export function computeFrameMetrics(
  vw: number,
  vh: number,
  isPortrait: boolean,
): FrameMetrics {
  const frameW = isPortrait ? 390 : 1440;
  const frameH = isPortrait ? 844 : 900;
  const u = Math.min(vw / frameW, vh / frameH);
  const frameLeft = (vw / u - frameW) / 2;
  const frameTop = isPortrait ? 0 : (vh / u - frameH) / 2;

  return {
    isPortrait,
    frameW,
    frameH,
    u,
    frameLeft,
    frameTop,
    mainCx: isPortrait ? 240 : 737,
    mainBase: isPortrait ? 600 : 680,
    mainScale: isPortrait ? 0.25 : 0.453,
    sideCx: isPortrait ? 112 : 478,
    sideBase: isPortrait ? 550 : 578,
    sideScale: isPortrait ? 0.225 : 0.42,
  };
}

export interface SpritePlacement {
  width: number;
  height: number;
  left: number;
  top: number;
  bgW: number;
  bgH: number;
  bgX: number;
  bgY: number;
}

export function computeSpritePlacement(
  box: SpriteBox,
  cx: number,
  baseY: number,
  figScale: number,
  u: number,
): SpritePlacement {
  const sc = figScale * u;
  const width = box.w * sc;
  const height = box.h * sc;
  return {
    width,
    height,
    left: cx * u - width / 2,
    top: baseY * u - height,
    bgW: SHEET_WIDTH * sc,
    bgH: SHEET_HEIGHT * sc,
    bgX: -box.x * sc,
    bgY: -box.y * sc,
  };
}

export function computeDropStartY(metrics: FrameMetrics): number {
  return -(metrics.mainBase + metrics.frameTop + 40);
}

export function computeFallEndY(metrics: FrameMetrics): number {
  return metrics.frameH + metrics.frameTop - metrics.mainBase + 760;
}

export function computeSidekickHiddenOffset(metrics: FrameMetrics): {
  x: number;
  y: number;
  r: number;
  s: number;
} {
  return {
    x: metrics.mainCx - metrics.sideCx,
    y: (metrics.mainBase - metrics.sideBase) * 0.4,
    r: 0,
    s: 0.86,
  };
}

export function computeMotionBlurUnits(deltaYUnits: number): number {
  return Math.min(12, Math.abs(deltaYUnits) * 0.45);
}

export function computeQuadraticBezierPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  t: number,
): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

export function computeFlightControlPoint(
  start: { x: number; y: number },
  end: { x: number; y: number },
  figureHeight: number,
): { x: number; y: number } {
  return {
    x: start.x + (end.x - start.x) * 0.35,
    y: Math.min(start.y, end.y) - figureHeight * 0.35,
  };
}

export function clampQuantity(qty: number): number {
  return Math.max(MIN_QTY, Math.min(MAX_QTY, Math.round(qty)));
}

export function wrapVariantIndex(current: number, dir: number, total: number): number {
  return (((current + dir) % total) + total) % total;
}

export function parseHoldParam(search: string, fallbackMs: number): number {
  const raw = new URLSearchParams(search).get('hold');
  if (raw === null || raw.trim() === '') return fallbackMs;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallbackMs;
}
