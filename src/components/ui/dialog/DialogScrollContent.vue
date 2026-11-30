<script setup lang="ts">
  import type { DialogContentEmits, DialogContentProps } from 'reka-ui';
  import type { HTMLAttributes } from 'vue';
  import { reactiveOmit } from '@vueuse/core';
  import {
    DialogClose,
    DialogContent,
    DialogOverlay,
    DialogPortal,
    useForwardPropsEmits,
  } from 'reka-ui';
  import { cn } from '@/utils';
  import { Icon } from '@/components';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(
    defineProps<DialogContentProps & { class?: HTMLAttributes['class']; closeLabel?: string }>(),
    { class: undefined, closeLabel: 'Close' }
  );
  const emits = defineEmits<DialogContentEmits>();

  const delegatedProps = reactiveOmit(props, 'class', 'closeLabel');

  const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <DialogPortal>
    <DialogOverlay
      class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/80"
    >
      <DialogContent
        :class="
          cn(
            'border-border-default bg-bg-surface relative z-50 my-8 grid w-full max-w-lg gap-4 border p-6 shadow-lg duration-200 sm:rounded-lg md:w-full',
            props.class
          )
        "
        v-bind="{ ...$attrs, ...forwarded }"
        @pointer-down-outside="
          (event) => {
            const originalEvent = event.detail.originalEvent;
            const target = originalEvent.target as HTMLElement;
            if (
              originalEvent.offsetX > target.clientWidth ||
              originalEvent.offsetY > target.clientHeight
            ) {
              event.preventDefault();
            }
          }
        "
      >
        <slot />

        <DialogClose
          class="hover:bg-bg-hovered absolute end-4 top-4 rounded-md p-0.5 transition-colors"
        >
          <Icon icon="hugeicons--cancel-01#" />
          <span class="sr-only">{{ closeLabel }}</span>
        </DialogClose>
      </DialogContent>
    </DialogOverlay>
  </DialogPortal>
</template>
