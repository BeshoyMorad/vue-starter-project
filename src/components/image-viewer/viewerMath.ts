// The numbers behind the image viewer: zoom limits, pan bounds and where a zoom lands. No DOM,
// no framework, so both the Vue and the React viewer share it and it is tested on its own.

export interface ViewerTransform {
  /** 1 is the image fitted inside the stage. */
  scale: number;
  /** Degrees, a multiple of 90, always 0 to 270. */
  rotate: number;
  flipX: boolean;
  flipY: boolean;
  /** Offset of the image from the centre of the stage, in pixels. */
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface ZoomLimits {
  min: number;
  max: number;
}

export const initialTransform: ViewerTransform = {
  scale: 1,
  rotate: 0,
  flipX: false,
  flipY: false,
  x: 0,
  y: 0,
};

export const defaultZoomLimits: ZoomLimits = { min: 1, max: 8 };

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** A rotation by `delta` degrees, kept in 0 to 270. */
export const normalizeRotation = (degrees: number): number => ((degrees % 360) + 360) % 360;

/** A quarter turn changes which side of the image faces the stage's width. */
export const isSideways = (rotate: number): boolean => rotate % 180 !== 0;

/**
 * The size the image takes when fitted inside the stage (`object-fit: contain`), after the
 * rotation: a sideways picture is fitted by its turned size.
 */
export function fittedSize(natural: Size, stage: Size, rotate: number): Size {
  if (!natural.width || !natural.height || !stage.width || !stage.height) {
    return { width: 0, height: 0 };
  }
  const turned = isSideways(rotate) ? { width: natural.height, height: natural.width } : natural;
  const ratio = Math.min(stage.width / turned.width, stage.height / turned.height);
  return { width: turned.width * ratio, height: turned.height * ratio };
}

/** The scale at which one image pixel is one screen pixel (the "actual size" view). */
export function actualSizeScale(natural: Size, stage: Size, rotate: number): number {
  const fitted = fittedSize(natural, stage, rotate);
  const turnedWidth = isSideways(rotate) ? natural.height : natural.width;
  return fitted.width ? turnedWidth / fitted.width : 1;
}

/** How far the image may be dragged from the centre: nothing while it fits in the stage. */
export function panBounds(
  natural: Size,
  stage: Size,
  transform: Pick<ViewerTransform, 'scale' | 'rotate'>
): Point {
  const fitted = fittedSize(natural, stage, transform.rotate);
  return {
    x: Math.max(0, (fitted.width * transform.scale - stage.width) / 2),
    y: Math.max(0, (fitted.height * transform.scale - stage.height) / 2),
  };
}

/** Puts the offset back inside the pan bounds (a picture that fits is always centred). */
export function clampPan(natural: Size, stage: Size, transform: ViewerTransform): ViewerTransform {
  const bounds = panBounds(natural, stage, transform);
  return {
    ...transform,
    x: clamp(transform.x, -bounds.x, bounds.x),
    y: clamp(transform.y, -bounds.y, bounds.y),
  };
}

/**
 * Zooms to `scale` keeping the point under `anchor` (relative to the centre of the stage) where
 * it is, then clamps the pan. Without an anchor it zooms around the centre.
 */
export function zoomTo(
  transform: ViewerTransform,
  scale: number,
  limits: ZoomLimits,
  geometry: { natural: Size; stage: Size },
  anchor: Point = { x: 0, y: 0 }
): ViewerTransform {
  const next = clamp(scale, limits.min, limits.max);
  const ratio = transform.scale ? next / transform.scale : 1;
  return clampPan(geometry.natural, geometry.stage, {
    ...transform,
    scale: next,
    x: anchor.x - (anchor.x - transform.x) * ratio,
    y: anchor.y - (anchor.y - transform.y) * ratio,
  });
}

/** A wheel step: scroll up zooms in. `deltaY` of the event, `sensitivity` per 100 units. */
export function wheelFactor(deltaY: number, sensitivity = 0.15): number {
  return Math.exp((-deltaY / 100) * sensitivity * 2);
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** The next index in a list of `count`, wrapping when `loop`; the same index when it cannot move. */
export function stepIndex(index: number, delta: number, count: number, loop: boolean): number {
  if (count <= 0) return 0;
  const next = index + delta;
  if (loop) return ((next % count) + count) % count;
  return clamp(next, 0, count - 1);
}
