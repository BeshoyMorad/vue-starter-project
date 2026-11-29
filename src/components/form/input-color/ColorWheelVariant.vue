<script setup lang="ts">
  import { toRefs } from 'vue';
  import { cn } from '@/utils';
  import { inputVariants } from '@/components/ui/input';
  import { fillLabel } from '@/utils/labels';
  import ColorPalettePopover from './ColorPalettePopover.vue';
  import { useColorFieldContext } from './colorFieldContext';

  defineOptions({
    inheritAttrs: false,
  });

  const {
    testId,
    disabled,
    readonly,
    placeholder,
    modelValue,
    activeColor,
    isColorInvalid,
    isPopoverOpen,
    shouldShowInput,
    wrapperClass,
    inputClass,
    triggerClass,
    wheelClass,
    text,
    paletteProps,
    openNativePicker,
    openEyeDropper,
    copyColor,
    handleTextInput,
    handleBlur,
    selectPreset,
  } = toRefs(useColorFieldContext());
</script>

<template>
  <div :class="cn('inline-flex items-center gap-3', wrapperClass)">
    <!-- First Wheel: Trigger for choosing color -->
    <ColorPalettePopover
      v-model:open="isPopoverOpen"
      v-bind="paletteProps"
      @select-preset="selectPreset"
      @copy-color="copyColor"
      @open-native-picker="openNativePicker"
      @open-eye-dropper="openEyeDropper"
    >
      <template #trigger>
        <button
          type="button"
          :disabled="disabled || readonly"
          :data-test-id="`${testId}-wheel-trigger`"
          :title="text.chooseColor"
          :class="
            cn(
              'group focus:ring-primary-500 relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-neutral-300 shadow-xs transition-transform hover:scale-110 focus:ring-2 focus:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700',
              wheelClass
            )
          "
          style="
            background: conic-gradient(
              from 0deg,
              #ff0000,
              #ffff00,
              #00ff00,
              #00ffff,
              #0000ff,
              #ff00ff,
              #ff0000
            );
          "
        >
          <span class="sr-only">{{ text.chooseColor }}</span>
        </button>
      </template>
    </ColorPalettePopover>

    <!-- Second Circle: Displays the color (no function) -->
    <div
      :data-test-id="`${testId}-display`"
      :class="
        cn(
          'size-8 shrink-0 rounded-full border border-neutral-300 shadow-xs dark:border-neutral-700',
          triggerClass
        )
      "
      :style="{ backgroundColor: activeColor }"
      :title="fillLabel(text.selectedColor, { color: activeColor })"
    />

    <!-- Optional Hex Text Input if requested -->
    <input
      v-if="shouldShowInput"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :aria-invalid="isColorInvalid ? 'true' : undefined"
      :data-test-id="testId"
      v-bind="$attrs"
      :class="
        cn(
          inputVariants(),
          'inline-flex h-10 w-32 px-3 font-mono text-sm tracking-wider',
          inputClass,
          $attrs.class
        )
      "
      @input="handleTextInput"
      @blur="handleBlur"
    />
  </div>
</template>
