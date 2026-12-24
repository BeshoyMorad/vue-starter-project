import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue';
import { useElementSize } from '@vueuse/core';
import {
  actualSizeScale,
  clampPan,
  distance,
  fittedSize,
  initialTransform,
  isSideways,
  midpoint,
  normalizeRotation,
  stepIndex,
  wheelFactor,
  zoomTo,
  type Point,
  type Size,
  type ViewerTransform,
} from './viewerMath';

export interface ImageViewerOptions {
  count: Ref<number>;
  index: Ref<number>;
  loop: Ref<boolean>;
  minZoom: Ref<number>;
  maxZoom: Ref<number>;
  zoomStep: Ref<number>;
  /** `ltr` or `rtl`: swaps the arrow keys and the swipe direction. */
  direction: () => 'ltr' | 'rtl';
}

const SWIPE_DISTANCE = 60;
const DOUBLE_CLICK_SCALE = 2.5;

/**
 * The state and gestures of the image viewer: zoom (buttons, wheel, double click, pinch), pan,
 * rotate, flip, swipe and keys. The picture is fitted inside `stage` at scale 1.
 */
// eslint-disable-next-line max-lines-per-function -- one closure holds the transform and every gesture that changes it
export function useImageViewer(options: ImageViewerOptions) {
  const stage = ref<HTMLElement | null>(null);
  const { width, height } = useElementSize(stage);
  const stageSize = computed<Size>(() => ({ width: width.value, height: height.value }));
  const natural = ref<Size>({ width: 0, height: 0 });
  const transform = ref<ViewerTransform>({ ...initialTransform });
  const isDragging = ref(false);
  const failed = ref(false);

  const limits = computed(() => ({ min: options.minZoom.value, max: options.maxZoom.value }));
  const geometry = () => ({ natural: natural.value, stage: stageSize.value });
  const percent = computed(() => Math.round(transform.value.scale * 100));
  const canPan = computed(() => transform.value.scale > 1);

  // The image box before rotation: a sideways picture is laid out turned back.
  const box = computed<Size | null>(() => {
    const fitted = fittedSize(natural.value, stageSize.value, transform.value.rotate);
    if (!fitted.width) return null;
    return isSideways(transform.value.rotate)
      ? { width: fitted.height, height: fitted.width }
      : fitted;
  });

  const imageStyle = computed(() => {
    const t = transform.value;
    return {
      width: box.value ? `${box.value.width}px` : undefined,
      height: box.value ? `${box.value.height}px` : undefined,
      transform: `translate(${t.x}px, ${t.y}px) scale(${t.scale}) rotate(${t.rotate}deg) scale(${t.flipX ? -1 : 1}, ${t.flipY ? -1 : 1})`,
    };
  });

  const resetAll = () => {
    transform.value = { ...initialTransform };
  };

  // A new picture starts fitted and unrotated, and its size is unknown until it loads.
  watch(options.index, () => {
    resetAll();
    natural.value = { width: 0, height: 0 };
    failed.value = false;
  });

  const apply = (next: ViewerTransform) => {
    transform.value = clampPan(natural.value, stageSize.value, next);
  };

  const zoomBy = (factor: number, anchor?: Point) =>
    (transform.value = zoomTo(
      transform.value,
      transform.value.scale * factor,
      limits.value,
      geometry(),
      anchor
    ));
  const setScale = (scale: number, anchor?: Point) =>
    (transform.value = zoomTo(transform.value, scale, limits.value, geometry(), anchor));
  const fit = () => setScale(1);
  const zoomIn = () => setScale(transform.value.scale + options.zoomStep.value);
  const zoomOut = () => setScale(transform.value.scale - options.zoomStep.value);
  const toggleActualSize = () => {
    const actual = actualSizeScale(natural.value, stageSize.value, transform.value.rotate);
    // Already at actual size (or the picture is smaller than the stage): back to fitted.
    if (Math.abs(transform.value.scale - actual) < 0.01 || actual <= 1) fit();
    else setScale(actual);
  };

  const rotate = (delta: 90 | -90) => {
    // A turn changes the fitted size, so the pan is reset instead of kept out of bounds.
    transform.value = {
      ...initialTransform,
      flipX: transform.value.flipX,
      flipY: transform.value.flipY,
      rotate: normalizeRotation(transform.value.rotate + delta),
    };
  };
  const flip = (axis: 'x' | 'y') => {
    // Flipping after a quarter turn mirrors the other screen axis.
    const sideways = isSideways(transform.value.rotate);
    const onX = (axis === 'x') !== sideways;
    transform.value = onX
      ? { ...transform.value, flipX: !transform.value.flipX }
      : { ...transform.value, flipY: !transform.value.flipY };
  };

  const go = (delta: number) => {
    options.index.value = stepIndex(
      options.index.value,
      delta,
      options.count.value,
      options.loop.value
    );
  };
  const goTo = (target: number) => {
    options.index.value = stepIndex(target, 0, options.count.value, false);
  };

  // ── Pointer gestures ──────────────────────────────────────────────────────
  const pointers = new Map<number, Point>();
  let pan: { start: Point; from: ViewerTransform } | null = null;
  let pinch: { distance: number; scale: number } | null = null;

  /** A client point relative to the centre of the stage. */
  const fromCentre = (point: Point): Point => {
    const rect = stage.value?.getBoundingClientRect();
    if (!rect) return point;
    return { x: point.x - (rect.left + rect.width / 2), y: point.y - (rect.top + rect.height / 2) };
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    zoomBy(wheelFactor(event.deltaY), fromCentre({ x: event.clientX, y: event.clientY }));
  };

  const onPointerDown = (event: PointerEvent) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
    if (pointers.size === 1) {
      pan = { start: { x: event.clientX, y: event.clientY }, from: transform.value };
      isDragging.value = true;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()] as [Point, Point];
      pinch = { distance: distance(a, b) || 1, scale: transform.value.scale };
      pan = null;
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()] as [Point, Point];
      setScale(pinch.scale * (distance(a, b) / pinch.distance), fromCentre(midpoint(a, b)));
      return;
    }
    if (pan && canPan.value) {
      const dx = event.clientX - pan.start.x;
      const dy = event.clientY - pan.start.y;
      apply({ ...pan.from, x: pan.from.x + dx, y: pan.from.y + dy });
    }
  };

  const onPointerUp = (event: PointerEvent) => {
    const wasSingle = pointers.size === 1;
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = null;
    // A swipe on a fitted picture changes the image.
    if (wasSingle && pan && !canPan.value && options.count.value > 1) {
      const dx = event.clientX - pan.start.x;
      const dy = event.clientY - pan.start.y;
      if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 2) {
        const forward = options.direction() === 'rtl' ? dx > 0 : dx < 0;
        go(forward ? 1 : -1);
      }
    }
    if (pointers.size === 0) {
      pan = null;
      isDragging.value = false;
    } else if (pointers.size === 1) {
      const [rest] = [...pointers.values()] as [Point];
      pan = { start: rest, from: transform.value };
    }
  };

  const onDoubleClick = (event: MouseEvent) => {
    if (transform.value.scale > 1) fit();
    else setScale(DOUBLE_CLICK_SCALE, fromCentre({ x: event.clientX, y: event.clientY }));
  };

  // ── Keyboard ──────────────────────────────────────────────────────────────
  const onKeydown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const rtl = options.direction() === 'rtl';
    const handlers: Record<string, () => void> = {
      '+': zoomIn,
      '=': zoomIn,
      '-': zoomOut,
      '0': fit,
      r: () => rotate(event.shiftKey ? -90 : 90),
      R: () => rotate(-90),
      ArrowRight: () => go(rtl ? -1 : 1),
      ArrowLeft: () => go(rtl ? 1 : -1),
      Home: () => goTo(0),
      End: () => goTo(options.count.value - 1),
    };
    const handler = handlers[event.key];
    if (!handler) return;
    event.preventDefault();
    handler();
  };

  const onLoad = (event: Event) => {
    const img = event.target as HTMLImageElement;
    natural.value = { width: img.naturalWidth, height: img.naturalHeight };
    failed.value = false;
  };
  const onError = () => {
    failed.value = true;
  };

  // Fitted sizes depend on the stage: keep the pan inside when the window changes.
  watch(stageSize, () => apply(transform.value));
  onBeforeUnmount(() => pointers.clear());

  return {
    stage,
    transform,
    imageStyle,
    percent,
    canPan,
    isDragging,
    failed,
    zoomIn,
    zoomOut,
    fit,
    toggleActualSize,
    rotate,
    flip,
    resetAll,
    go,
    goTo,
    handlers: { onWheel, onPointerDown, onPointerMove, onPointerUp, onDoubleClick },
    onKeydown,
    onLoad,
    onError,
  };
}
