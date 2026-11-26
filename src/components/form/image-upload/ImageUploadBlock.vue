<script setup lang="ts">
  import { cn } from '@/utils';
  import { Icon } from '@/components';
  import type { ImageUploadLabels } from './labels';

  defineProps<{
    previewUrl: string | null;
    hasMedia: boolean;
    disabled?: boolean;
    invalid?: boolean;
    displayHint?: string;
    testId?: string;
    labels: ImageUploadLabels;
    placeholder?: string;
    sizePreset: 'logo' | 'smallLogo' | 'avatar';
    sizeClass: string;
  }>();

  const emit = defineEmits<{
    (e: 'trigger'): void;
    (e: 'clear', event: Event): void;
  }>();
</script>

<template>
  <div :class="cn('group relative', sizeClass)">
    <div
      :class="
        cn(
          'relative flex size-full items-center justify-center overflow-hidden border-[1.5px] transition-all duration-300',
          sizePreset === 'avatar' ? 'rounded-full' : 'rounded-lg',
          hasMedia
            ? 'bg-background-surface'
            : 'bg-background hover:bg-default-hovered cursor-pointer border-dashed',
          invalid
            ? 'border-border-danger'
            : hasMedia
              ? 'border-border-disabled'
              : 'border-border-disabled hover:border-border-primary',
          {
            'pointer-events-none cursor-not-allowed opacity-50': disabled,
          }
        )
      "
      @click="emit('trigger')"
    >
      <template v-if="hasMedia">
        <!-- Image Preview -->
        <img
          :src="previewUrl || ''"
          :alt="labels.preview"
          class="size-full object-cover select-none"
        />

        <!-- Hover Overlay -->
        <div
          class="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        >
          <div class="flex flex-col items-center gap-1 text-xs font-semibold text-white">
            <Icon icon="hugeicons--pencil-edit-02" class="size-5" />
            <span>{{ labels.change }}</span>
          </div>
        </div>
      </template>

      <template v-else>
        <!-- Placeholder / Drag & Drop view -->
        <div class="flex flex-col items-center justify-center p-4 text-center select-none">
          <Icon icon="hugeicons--image-upload" class="text-foreground-disabled mb-2 size-6" />
          <span class="text-foreground text-xs font-medium">{{ placeholder }}</span>
        </div>
      </template>
    </div>

    <!-- Remove/Delete Button -->
    <button
      v-if="hasMedia"
      type="button"
      :aria-label="labels.remove"
      :data-test-id="`${testId}-remove`"
      :class="
        cn(
          'absolute z-10 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-all duration-200 hover:scale-105 hover:bg-black/80',
          sizePreset === 'avatar' ? '-end-1 -top-1' : 'end-1.5 top-1.5'
        )
      "
      @click="emit('clear', $event)"
    >
      <Icon icon="hugeicons--cancel-01" class="size-4" />
    </button>
  </div>
</template>
