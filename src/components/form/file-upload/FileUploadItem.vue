<script setup lang="ts">
  import { iconForFile, previewSrc, displayName } from '@/components/form/shared';
  import type { MediaValue } from '@/types/media';
  import { cn } from '@/utils';
  import { formatFileSize } from '@/utils/format';
  import { Icon } from '@/components';
  import type { FileUploadLabels } from './labels';

  defineProps<{
    mediaVal: MediaValue;
    index: number;
    testId?: string;
    disabled?: boolean;
    invalid?: boolean;
    labels: Pick<FileUploadLabels, 'preview' | 'remove' | 'fallbackName'>;
  }>();

  const emit = defineEmits<{ (e: 'remove', index: number): void }>();
</script>

<template>
  <div
    :data-test-id="`${testId}-item-${index}`"
    :class="
      cn('bg-background flex items-center gap-3 rounded-lg p-2', invalid && 'border-border-danger')
    "
  >
    <!-- Thumbnail / Icon -->
    <div
      class="relative flex h-10 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md"
    >
      <img
        v-if="previewSrc(mediaVal)"
        :src="previewSrc(mediaVal) || ''"
        :alt="labels.preview"
        class="size-full object-cover select-none"
      />
      <Icon v-else :icon="iconForFile(mediaVal)" class="size-5" />
    </div>

    <!-- Name / Size -->
    <div class="flex min-w-0 flex-1 flex-col">
      <span class="truncate text-xs font-medium">
        {{ displayName(mediaVal, labels.fallbackName) }}
      </span>
      <span v-if="mediaVal.file" class="text-foreground-caption text-xs">
        {{ formatFileSize(mediaVal.file.size) }}
      </span>
    </div>

    <!-- Remove Button -->
    <button
      type="button"
      :aria-label="labels.remove"
      :data-test-id="`${testId}-remove-${index}`"
      :disabled="disabled"
      class="hover:bg-default-hovered flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50"
      @click="emit('remove', index)"
    >
      <Icon icon="hugeicons--cancel-01" class="size-4" />
    </button>
  </div>
</template>
