<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
    DialogTrigger,
  } from 'reka-ui';
  import { Button, Icon } from '@/components';
  import { cn } from '@/utils';
  import ToolbarButton from './ViewerToolbarButton.vue';
  import ViewerThumbnails from './ViewerThumbnails.vue';
  import { fillLabel, mergeLabels } from '@/utils/labels';
  import { downloadImage, isSafeImageSrc, normalizeImages } from './images';
  import { defaultImageViewerLabels } from './labels';
  import { allImageViewerActions, type ImageViewerProps } from './types';
  import { useImageViewer } from './useImageViewer';

  const props = withDefaults(defineProps<Omit<ImageViewerProps, 'open' | 'index'>>(), {
    actions: () => allImageViewerActions,
    showThumbnails: true,
    loop: false,
    minZoom: 1,
    maxZoom: 8,
    zoomStep: 0.5,
    labels: undefined,
    testId: 'image-viewer',
  });

  const open = defineModel<boolean>('open', { default: false });
  const index = defineModel<number>('index', { default: 0 });

  const text = computed(() => mergeLabels(defaultImageViewerLabels, props.labels));
  const list = computed(() => normalizeImages(props.images).filter((i) => isSafeImageSrc(i.src)));
  const count = computed(() => list.value.length);
  const current = computed(() => list.value[Math.min(index.value, count.value - 1)]);
  const has = (action: (typeof allImageViewerActions)[number]) => props.actions.includes(action);
  const direction = () => (document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr');
  const isRtl = computed(() => open.value && direction() === 'rtl');

  const viewer = useImageViewer({
    count,
    index,
    loop: computed(() => props.loop),
    minZoom: computed(() => props.minZoom),
    maxZoom: computed(() => props.maxZoom),
    zoomStep: computed(() => props.zoomStep),
    direction,
  });

  const content = ref<{ $el: HTMLElement } | null>(null);
  const isFullscreen = ref(false);
  const toggleFullscreen = async () => {
    const element = content.value?.$el;
    if (!element?.requestFullscreen) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await element.requestFullscreen();
    isFullscreen.value = Boolean(document.fullscreenElement);
  };

  const isFirst = computed(() => !props.loop && index.value <= 0);
  const isLast = computed(() => !props.loop && index.value >= count.value - 1);
  const atMin = computed(() => viewer.transform.value.scale <= props.minZoom);
  const atMax = computed(() => viewer.transform.value.scale >= props.maxZoom);

  const toolbarButton =
    'text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/60 disabled:opacity-40';
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </DialogTrigger>

    <DialogPortal>
      <DialogOverlay data-slot="image-viewer-overlay" class="fixed inset-0 z-50 bg-black/90" />
      <DialogContent
        ref="content"
        data-slot="image-viewer"
        :data-test-id="testId"
        :dir="isRtl ? 'rtl' : undefined"
        class="fixed inset-0 z-50 flex flex-col text-white outline-none"
        @keydown="viewer.onKeydown"
      >
        <DialogTitle class="sr-only">{{ text.title }}</DialogTitle>
        <DialogDescription class="sr-only">
          {{ current?.alt ?? current?.caption ?? '' }}
        </DialogDescription>

        <!-- Top bar: counter, actions, close -->
        <div class="flex items-center justify-between gap-2 p-3">
          <span
            v-if="count > 1"
            class="text-sm tabular-nums"
            :data-test-id="`${testId}-counter`"
            aria-live="polite"
          >
            {{ fillLabel(text.counter, { current: index + 1, total: count }) }}
          </span>
          <span v-else />

          <div class="flex flex-wrap items-center justify-end gap-1" role="toolbar">
            <template v-if="has('zoom')">
              <ToolbarButton
                :disabled="atMin"
                :label="text.zoomOut"
                :test-id="`${testId}-zoom-out`"
                icon="hugeicons--zoom-out-area"
                @click="viewer.zoomOut"
              />
              <span
                class="min-w-12 text-center text-sm tabular-nums"
                :data-test-id="`${testId}-zoom-level`"
                >{{ viewer.percent.value }}%</span
              >
              <ToolbarButton
                :disabled="atMax"
                :label="text.zoomIn"
                :test-id="`${testId}-zoom-in`"
                icon="hugeicons--zoom-in-area"
                @click="viewer.zoomIn"
              />
            </template>
            <ToolbarButton
              v-if="has('actualSize')"
              :label="text.actualSize"
              :test-id="`${testId}-actual-size`"
              icon="hugeicons--search-visual"
              @click="viewer.toggleActualSize"
            />
            <template v-if="has('rotate')">
              <ToolbarButton
                :label="text.rotateLeft"
                :test-id="`${testId}-rotate-left`"
                icon="hugeicons--rotate-left-01"
                @click="viewer.rotate(-90)"
              />
              <ToolbarButton
                :label="text.rotateRight"
                :test-id="`${testId}-rotate-right`"
                icon="hugeicons--rotate-right-01"
                @click="viewer.rotate(90)"
              />
            </template>
            <template v-if="has('flip')">
              <ToolbarButton
                :label="text.flipHorizontal"
                :test-id="`${testId}-flip-x`"
                icon="hugeicons--flip-horizontal"
                @click="viewer.flip('x')"
              />
              <ToolbarButton
                :label="text.flipVertical"
                :test-id="`${testId}-flip-y`"
                icon="hugeicons--flip-vertical"
                @click="viewer.flip('y')"
              />
            </template>
            <ToolbarButton
              v-if="has('reset')"
              :label="text.reset"
              :test-id="`${testId}-reset`"
              icon="hugeicons--refresh"
              @click="viewer.resetAll"
            />
            <ToolbarButton
              v-if="has('fullscreen')"
              :label="isFullscreen ? text.exitFullscreen : text.fullscreen"
              :test-id="`${testId}-fullscreen`"
              :icon="isFullscreen ? 'hugeicons--arrow-shrink' : 'hugeicons--maximize-02'"
              @click="toggleFullscreen"
            />
            <ToolbarButton
              v-if="has('download') && current"
              :label="text.download"
              :test-id="`${testId}-download`"
              icon="hugeicons--download-02"
              @click="downloadImage(current)"
            />
            <slot name="actions" :image="current" :index="index" />
            <DialogClose as-child>
              <Button
                kind="ghost"
                size="icon"
                :class="toolbarButton"
                :aria-label="text.close"
                :title="text.close"
                :test-id="`${testId}-close`"
              >
                <Icon icon="hugeicons--cancel-01" />
              </Button>
            </DialogClose>
          </div>
        </div>

        <!-- Stage -->
        <div class="relative min-h-0 flex-1">
          <div
            :ref="(el) => (viewer.stage.value = el as HTMLElement | null)"
            data-slot="image-viewer-stage"
            :data-test-id="`${testId}-stage`"
            :class="
              cn(
                'absolute inset-0 flex touch-none items-center justify-center overflow-hidden select-none',
                viewer.canPan.value
                  ? viewer.isDragging.value
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-zoom-in'
              )
            "
            @wheel="viewer.handlers.onWheel"
            @pointerdown="viewer.handlers.onPointerDown"
            @pointermove="viewer.handlers.onPointerMove"
            @pointerup="viewer.handlers.onPointerUp"
            @pointercancel="viewer.handlers.onPointerUp"
            @dblclick="viewer.handlers.onDoubleClick"
          >
            <p v-if="viewer.failed.value" role="alert" class="text-sm">{{ text.failed }}</p>
            <img
              v-else-if="current"
              :key="current.src"
              :src="current.src"
              :alt="current.alt ?? ''"
              draggable="false"
              :data-test-id="`${testId}-image`"
              :style="viewer.imageStyle.value"
              :class="
                cn(
                  'max-h-full max-w-full object-contain will-change-transform',
                  viewer.isDragging.value ? '' : 'transition-transform duration-150 ease-out'
                )
              "
              @load="viewer.onLoad"
              @error="viewer.onError"
            />
          </div>

          <template v-if="count > 1">
            <Button
              kind="ghost"
              size="icon-lg"
              :class="
                cn(
                  toolbarButton,
                  'absolute inset-s-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40'
                )
              "
              :disabled="isFirst"
              :aria-label="text.previous"
              :title="text.previous"
              :test-id="`${testId}-previous`"
              @click="viewer.go(-1)"
            >
              <Icon icon="hugeicons--arrow-left-01" class="rtl:rotate-180" />
            </Button>
            <Button
              kind="ghost"
              size="icon-lg"
              :class="
                cn(
                  toolbarButton,
                  'absolute inset-e-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40'
                )
              "
              :disabled="isLast"
              :aria-label="text.next"
              :title="text.next"
              :test-id="`${testId}-next`"
              @click="viewer.go(1)"
            >
              <Icon icon="hugeicons--arrow-right-01" class="rtl:rotate-180" />
            </Button>
          </template>
        </div>

        <!-- Caption and thumbnails -->
        <div
          v-if="current?.caption || (showThumbnails && count > 1)"
          class="flex flex-col gap-2 p-3"
        >
          <slot name="caption" :image="current" :index="index">
            <p
              v-if="current?.caption"
              class="text-center text-sm"
              :data-test-id="`${testId}-caption`"
            >
              {{ current.caption }}
            </p>
          </slot>
          <ViewerThumbnails
            v-if="showThumbnails && count > 1"
            :images="list"
            :index="index"
            :labels="text"
            :test-id="testId"
            @select="viewer.goTo"
          />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
