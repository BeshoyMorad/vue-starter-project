<script setup lang="ts">
  import { Popover } from '@/components/ui/popover';
  import ColorPopoverContent from './ColorPopoverContent.vue';
  import type { ColorPaletteProps } from './colorFieldContext';

  withDefaults(defineProps<ColorPaletteProps>(), {
    presets: () => [],
    showPresets: true,
    showCustomPicker: true,
    showEyeDropper: false,
    hasEyeDropper: false,
  });

  const open = defineModel<boolean>('open', { default: false });

  const emit = defineEmits<{
    (e: 'selectPreset', color: string): void;
    (e: 'copyColor'): void;
    (e: 'openNativePicker'): void;
    (e: 'openEyeDropper'): void;
  }>();
</script>

<template>
  <Popover v-model:open="open" align="start" class="w-64 p-3" :show-arrow="true">
    <template #trigger>
      <slot name="trigger" />
    </template>

    <ColorPopoverContent
      :labels="labels"
      :color="color"
      :rgb-display="rgbDisplay"
      :presets="presets"
      :show-presets="showPresets"
      :show-custom-picker="showCustomPicker"
      :show-eye-dropper="showEyeDropper"
      :has-eye-dropper="hasEyeDropper"
      :test-id="testId"
      :is-copied="isCopied"
      @select-preset="emit('selectPreset', $event)"
      @copy-color="emit('copyColor')"
      @open-native-picker="emit('openNativePicker')"
      @open-eye-dropper="emit('openEyeDropper')"
    />
  </Popover>
</template>
