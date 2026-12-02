<script setup lang="ts">
  import type { PaginationEllipsisProps } from 'reka-ui';
  import type { HTMLAttributes } from 'vue';
  import { reactiveOmit } from '@vueuse/core';
  import { PaginationEllipsis } from 'reka-ui';
  import { cn } from '@/utils';
  import { Icon } from '@/components';

  const props = withDefaults(
    defineProps<PaginationEllipsisProps & { class?: HTMLAttributes['class']; label?: string }>(),
    { class: undefined, label: 'More pages' }
  );

  const delegatedProps = reactiveOmit(props, 'class', 'label');
</script>

<template>
  <PaginationEllipsis
    data-slot="pagination-ellipsis"
    v-bind="delegatedProps"
    :class="cn('flex size-9 items-center justify-center', props.class)"
  >
    <slot>
      <Icon icon="hugeicons--more-horizontal" />
      <span class="sr-only">{{ label }}</span>
    </slot>
  </PaginationEllipsis>
</template>
