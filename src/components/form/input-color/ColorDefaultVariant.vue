<script setup lang="ts">
  import { toRefs } from 'vue';
  import { cn } from '@/utils';
  import { inputVariants } from '@/components/ui/input';
  import { Icon } from '@/components';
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
    isValidHex,
    computedErrorMessage,
    showError,
    isPopoverOpen,
    isCopied,
    hasEyeDropper,
    shapeClass,
    rightPaddingClass,
    wrapperClass,
    inputClass,
    triggerClass,
    showEyeDropper,
    showCopy,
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
  <div class="w-full">
    <div :class="cn('relative flex w-full items-center', wrapperClass)">
      <!-- Swatch Trigger + Popover inside the input -->
      <div class="absolute inset-y-0 start-2.5 z-10 flex items-center">
        <ColorPalettePopover
          v-model:open="isPopoverOpen"
          v-bind="paletteProps"
          @select-preset="selectPreset"
          @copy-color="copyColor"
          @open-native-picker="openNativePicker"
          @open-eye-dropper="openEyeDropper"
        >
          <template #trigger>
            <!-- Optional Swatch Slot -->
            <slot
              name="swatch"
              :color="activeColor"
              :is-valid="isValidHex"
              :is-invalid="isColorInvalid"
              :is-open="isPopoverOpen"
              :open-popover="() => (isPopoverOpen = true)"
            >
              <button
                type="button"
                :disabled="disabled"
                :data-test-id="`${testId}-swatch-trigger`"
                :class="
                  cn(
                    'group focus:ring-primary-500 relative flex size-6 shrink-0 cursor-pointer items-center justify-center border shadow-xs transition-transform hover:scale-105 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
                    isColorInvalid
                      ? 'border-danger-500 ring-danger-500 ring-1'
                      : 'border-neutral-300 dark:border-neutral-700',
                    shapeClass,
                    triggerClass
                  )
                "
                :style="{ backgroundColor: activeColor }"
                :title="
                  isColorInvalid
                    ? text.invalidColor
                    : fillLabel(text.currentColor, { color: activeColor })
                "
              >
                <Icon
                  v-if="isColorInvalid && (modelValue || '').trim().length > 0"
                  icon="hugeicons--alert-circle"
                  class="text-danger-500 size-3.5 drop-shadow-sm"
                />
                <span class="sr-only">{{ text.openPalette }}</span>
              </button>
            </slot>
          </template>
        </ColorPalettePopover>
      </div>

      <!-- Hex Text Input -->
      <input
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
            'inline-flex h-10 w-full ps-11 font-mono text-sm tracking-wider',
            rightPaddingClass,
            inputClass,
            $attrs.class
          )
        "
        @input="handleTextInput"
        @blur="handleBlur"
      />

      <!-- Right Controls: EyeDropper & Copy -->
      <slot
        name="actions"
        :color="activeColor"
        :is-copied="isCopied"
        :copy-color="copyColor"
        :open-eye-dropper="openEyeDropper"
        :has-eye-dropper="hasEyeDropper"
      >
        <div
          v-if="showEyeDropper || showCopy"
          class="absolute inset-y-0 end-2.5 flex items-center gap-1"
        >
          <button
            v-if="showEyeDropper"
            type="button"
            tabindex="-1"
            :disabled="disabled || readonly"
            :data-test-id="`${testId}-eyedropper`"
            :title="text.pickColorFromScreen"
            class="text-text-secondary hover:text-text-default flex size-7 items-center justify-center rounded-md transition-colors hover:bg-neutral-100 focus:outline-none disabled:opacity-40 dark:hover:bg-neutral-800"
            @click="openEyeDropper"
          >
            <Icon icon="hugeicons--dropper" class="size-4" />
          </button>

          <button
            v-if="showCopy"
            type="button"
            tabindex="-1"
            :data-test-id="`${testId}-copy`"
            :title="text.copyHex"
            class="text-text-secondary hover:text-text-default flex size-7 items-center justify-center rounded-md transition-colors hover:bg-neutral-100 focus:outline-none dark:hover:bg-neutral-800"
            @click="copyColor"
          >
            <Icon
              :icon="isCopied ? 'hugeicons--tick-01' : 'hugeicons--copy-01'"
              :class="isCopied ? 'size-4 text-emerald-500' : 'size-4'"
            />
          </button>
        </div>
      </slot>
    </div>

    <!-- Error message slot -->
    <slot name="error" :error="computedErrorMessage" :is-invalid="isColorInvalid">
      <p v-if="showError" class="text-danger-500 mt-1 text-xs font-medium">
        {{ computedErrorMessage }}
      </p>
    </slot>
  </div>
</template>
