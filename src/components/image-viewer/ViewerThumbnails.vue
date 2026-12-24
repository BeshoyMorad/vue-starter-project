<script setup lang="ts">
  import { cn } from '@/utils';
  import { fillLabel } from '@/utils/labels';
  import type { ViewerImage } from './images';
  import type { ImageViewerLabels } from './labels';

  defineProps<{
    images: ViewerImage[];
    index: number;
    labels: ImageViewerLabels;
    testId: string;
  }>();

  defineEmits<{ (e: 'select', index: number): void }>();
</script>

<template>
  <div
    role="group"
    :aria-label="labels.thumbnails"
    class="flex justify-center gap-2 overflow-x-auto py-1"
  >
    <button
      v-for="(image, position) in images"
      :key="`${position}-${image.src}`"
      type="button"
      :aria-label="fillLabel(labels.thumbnail, { index: position + 1 })"
      :aria-current="position === index ? 'true' : undefined"
      :data-test-id="`${testId}-thumb-${position}`"
      :class="
        cn(
          'size-14 shrink-0 overflow-hidden rounded-md border-2 border-transparent opacity-60 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none',
          position === index && 'border-white opacity-100'
        )
      "
      @click="$emit('select', position)"
    >
      <img :src="image.thumbnail ?? image.src" alt="" class="size-full object-cover" />
    </button>
  </div>
</template>
