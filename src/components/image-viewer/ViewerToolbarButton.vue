<script setup lang="ts">
  import { Button, Icon } from '@/components';

  defineProps<{
    icon: string;
    label: string;
    testId: string;
    disabled?: boolean;
  }>();
</script>

<template>
  <Button
    kind="ghost"
    size="icon"
    class="text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/60 disabled:opacity-40"
    :disabled="disabled"
    :aria-label="label"
    :title="label"
    :test-id="testId"
  >
    <Icon :icon="icon" />
  </Button>
</template>
