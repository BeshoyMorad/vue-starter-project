<script setup lang="ts">
  import type { PaginationPrevProps } from 'reka-ui';
  import type { HTMLAttributes } from 'vue';
  import type { ButtonVariants } from '@/components/ui/button';
  import { reactiveOmit } from '@vueuse/core';
  import { PaginationPrev, useForwardProps } from 'reka-ui';
  import { cn } from '@/utils';
  import { buttonVariants } from '@/components/ui/button';
  import { Icon } from '@/components';

  const props = withDefaults(
    defineProps<
      PaginationPrevProps & {
        size?: ButtonVariants['size'];
        class?: HTMLAttributes['class'];
      }
    >(),
    {
      size: 'default',
      class: '',
    }
  );

  const delegatedProps = reactiveOmit(props, 'class', 'size');
  const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <PaginationPrev
    data-slot="pagination-previous"
    :class="cn(buttonVariants({ variant: 'ghost', size }), 'gap-1 px-2.5 sm:pe-2.5', props.class)"
    v-bind="forwarded"
  >
    <slot>
      <Icon icon="hugeicons--arrow-left-01" class="rtl:rotate-180" />
    </slot>
  </PaginationPrev>
</template>
