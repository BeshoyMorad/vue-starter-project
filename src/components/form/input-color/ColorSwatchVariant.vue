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
    shapeClass,
    wrapperClass,
    inputClass,
    triggerClass,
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
          :disabled="disabled"
          :data-test-id="`${testId}-swatch-trigger`"
          :class="
            cn(
              'group focus:ring-primary-500 relative flex size-8 shrink-0 cursor-pointer items-center justify-center border border-neutral-300 shadow-xs transition-transform hover:scale-110 focus:ring-2 focus:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700',
              shapeClass,
              triggerClass
            )
          "
          :style="{ backgroundColor: activeColor }"
          :title="fillLabel(text.currentColor, { color: activeColor })"
        >
          <span class="sr-only">{{ text.openPalette }}</span>
        </button>
      </template>
    </ColorPalettePopover>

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
