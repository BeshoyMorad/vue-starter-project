import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue';
import { dragHasFiles, dragLooksAcceptable } from './dropzone';
import { dropzoneState } from './dropzoneStyles';

export interface DropzoneOptions {
  disabled?: MaybeRefOrGetter<boolean | undefined>;
  /** The mime types the field takes; a drag of others shows as rejected. */
  allowedTypes?: MaybeRefOrGetter<readonly string[] | undefined>;
  /** Files taken from one drop. A single-file field takes the first. Default: all. */
  maxPerDrop?: number;
  onDrop: (files: File[]) => void;
}

/**
 * Drag-and-drop for an upload field. Spread `bindings` on the element that takes the drop; read
 * `state` (`idle`, `active`, `reject`) to style it.
 *
 * `dragenter` and `dragleave` also fire for every child the pointer crosses, so a depth counter,
 * not a flag, says whether the drag is still over the zone.
 */
// eslint-disable-next-line max-lines-per-function -- one closure holds the drag state and its four handlers
export function useDropzone(options: DropzoneOptions) {
  const depth = ref(0);
  const isRejected = ref(false);
  const isDragging = computed(() => depth.value > 0);
  const isDisabled = () => Boolean(toValue(options.disabled));

  const reset = () => {
    depth.value = 0;
    isRejected.value = false;
  };

  const onDragenter = (event: DragEvent) => {
    if (isDisabled() || !dragHasFiles(event)) return;
    event.preventDefault();
    depth.value += 1;
    isRejected.value = !dragLooksAcceptable(
      event.dataTransfer?.items,
      toValue(options.allowedTypes)
    );
  };

  const onDragover = (event: DragEvent) => {
    if (isDisabled() || !dragHasFiles(event)) return;
    // Without this the browser does not allow a drop here.
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = isRejected.value ? 'none' : 'copy';
  };

  const onDragleave = (event: DragEvent) => {
    if (!dragHasFiles(event)) return;
    depth.value = Math.max(0, depth.value - 1);
    if (depth.value === 0) isRejected.value = false;
  };

  const onDrop = (event: DragEvent) => {
    if (!dragHasFiles(event)) return;
    // A file dropped outside a zone would make the browser open it.
    event.preventDefault();
    const wasDisabled = isDisabled();
    reset();
    if (wasDisabled) return;
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length)
      options.onDrop(options.maxPerDrop ? files.slice(0, options.maxPerDrop) : files);
  };

  return {
    isDragging,
    isRejected,
    state: computed(() =>
      dropzoneState({
        isDragging: isDragging.value,
        isRejected: isRejected.value,
        disabled: isDisabled(),
      })
    ),
    bindings: { onDragenter, onDragover, onDragleave, onDrop },
  };
}
