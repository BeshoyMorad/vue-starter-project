<script setup lang="ts">
  defineProps<{
    variant: 'default' | 'success' | 'warning' | 'danger' | 'primary';
    /** Classes that replace the variant's colours. */
    color?: string;
  }>();
</script>

<template>
  <span
    :class="[
      'rounded-full px-2 py-1 text-xs capitalize',
      color || {
        'bg-bg-default text-text-caption': variant === 'default',
        'bg-bg-success-default/10 text-text-success': variant === 'success',
        'bg-bg-primary-default/10 text-text-primary': variant === 'primary',
        'bg-bg-danger-default/10 text-text-danger': variant === 'danger',
        'bg-bg-warning-default/10 text-text-warning': variant === 'warning',
      },
    ]"
  >
    <slot></slot>
  </span>
</template>
