<script setup lang="ts">
  import { Icon } from '@/components';
  import { cn } from '@/utils';
  import { dropzoneVariants, type DropzoneState } from './dropzoneStyles';

  defineProps<{
    state: DropzoneState;
    dropHere: string;
    dropRejected: string;
    /** Icon only, for a zone too small for the text (an avatar). */
    compact?: boolean;
    /** Radius of the zone, so the overlay follows its corners. */
    roundedClass?: string;
  }>();
</script>

<template>
  <div
    v-if="state !== 'idle'"
    data-slot="drop-overlay"
    :data-state="state"
    aria-hidden="true"
    :class="
      cn(
        'pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-2 border-2 border-dashed text-sm font-medium backdrop-blur-[1px]',
        dropzoneVariants({ state }),
        roundedClass ?? 'rounded-lg'
      )
    "
  >
    <Icon
      :icon="state === 'reject' ? 'hugeicons--cancel-circle' : 'hugeicons--upload-01'"
      class="size-5 shrink-0"
    />
    <span v-if="!compact" class="truncate">{{ state === 'reject' ? dropRejected : dropHere }}</span>
  </div>
</template>
