<script setup lang="ts">
  import { cn } from '@/utils';
  import { Button, Icon } from '@/components';
  import type { ImageUploadLabels } from './labels';

  defineProps<{
    previewUrl: string | null;
    hasMedia: boolean;
    disabled?: boolean;
    invalid?: boolean;
    displayHint?: string;
    testId?: string;
    labels: ImageUploadLabels;
  }>();

  const emit = defineEmits<{
    (e: 'trigger'): void;
    (e: 'clear', event: Event): void;
  }>();
</script>

<template>
  <div class="group relative flex items-center gap-4">
    <div class="relative size-24 shrink-0">
      <div
        :class="
          cn(
            'relative flex size-full items-center justify-center overflow-hidden rounded-full border-[1.5px] transition-all duration-300',
            hasMedia
              ? 'bg-background-surface'
              : 'hover:bg-default-hovered cursor-pointer border-dashed bg-transparent',
            invalid
              ? 'border-border-danger'
              : hasMedia
                ? 'border-border'
                : 'border-border hover:border-border-primary',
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
            <Icon icon="hugeicons--pencil-edit-02" class="size-5 text-white" />
          </div>
        </template>

        <template v-else>
          <!-- Circular Placeholder Icon -->
          <Icon icon="hugeicons--image-add-01" class="text-foreground-disabled size-8" />
        </template>
      </div>

      <!-- Remove Button for Default Preset -->
      <button
        v-if="hasMedia"
        type="button"
        :aria-label="labels.remove"
        :data-test-id="`${testId}-remove`"
        class="absolute -end-1 -top-1 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-all duration-200 hover:scale-105 hover:bg-black/80"
        @click="emit('clear', $event)"
      >
        <Icon icon="hugeicons--cancel-01" class="size-4" />
      </button>
    </div>

    <div class="flex flex-col items-start gap-1.5">
      <Button
        type="button"
        variant="ghost"
        :disabled="disabled"
        icon="hugeicons--upload-01"
        icon-size="sm"
        size="sm"
        :test-id="`${testId}-upload-btn`"
        class="cursor-pointer font-semibold"
        @click="emit('trigger')"
      >
        {{ labels.upload }}
      </Button>
      <span v-if="displayHint" class="text-foreground-caption text-xs">
        {{ displayHint }}
      </span>
    </div>
  </div>
</template>
