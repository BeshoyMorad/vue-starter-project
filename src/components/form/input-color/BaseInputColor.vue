<script setup lang="ts">
  import { ref, computed, onMounted, reactive, toRefs } from 'vue';
  import { useVModel } from '@vueuse/core';
  import { cn } from '@/utils';
  import { copyToClipboard } from '@/utils/clipboard';
  import { mergeLabels } from '@/utils/labels';
  import type { BaseInputColorProps } from './types';
  import { defaultInputColorLabels } from './labels';
  import { DEFAULT_PRESETS } from './constants';
  import { useColorField } from './useColorField';
  import { provideColorField, type ColorFieldContext } from './colorFieldContext';
  import ColorWheelVariant from './ColorWheelVariant.vue';
  import ColorSwatchVariant from './ColorSwatchVariant.vue';
  import ColorDefaultVariant from './ColorDefaultVariant.vue';
  import ColorPalettePopover from './ColorPalettePopover.vue';
  import { useInPageEyeDropper, EYEDROPPER_PEN_CURSOR } from './useInPageEyeDropper';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<BaseInputColorProps>(), {
    modelValue: undefined,
    defaultValue: '#3b82f6',
    placeholder: '#3b82f6',
    disabled: false,
    readonly: false,
    presets: () => [...DEFAULT_PRESETS],
    showPresets: true,
    showCustomPicker: true,
    showEyeDropper: false,
    showCopy: true,
    testId: 'input-color',
    variant: 'default',
    shape: 'square',
    showInput: undefined,
    required: false,
    validate: true,
    errorMessage: undefined,
    ariaInvalid: undefined,
    wrapperClass: undefined,
    inputClass: undefined,
    triggerClass: undefined,
    wheelClass: undefined,
    labels: undefined,
  });
  const text = computed(() => mergeLabels(defaultInputColorLabels, props.labels));

  const emits = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    (e: 'validate', isValid: boolean): void;
  }>();

  const modelValue = useVModel(props, 'modelValue', emits, {
    passive: true,
    defaultValue: props.defaultValue ?? '#3b82f6',
  });

  const nativeInputRef = ref<HTMLInputElement | null>(null);
  const isCopied = ref(false);
  const hasEyeDropper = ref(false);
  const isPopoverOpen = ref(false);
  const isTouched = ref(false);
  const inPageEyeDropper = useInPageEyeDropper();

  onMounted(() => {
    hasEyeDropper.value = typeof window !== 'undefined' && 'EyeDropper' in window;
  });

  const {
    isValidHex,
    isColorInvalid,
    computedErrorMessage,
    activeColor,
    shouldShowInput,
    shapeClass,
    normalizedHex,
    rgbDisplay,
    rightPaddingClass,
  } = useColorField(props, modelValue, text);

  const showError = computed(() => {
    return isTouched.value && isColorInvalid.value && !!computedErrorMessage.value;
  });

  const paletteProps = computed(() => ({
    labels: text.value,
    color: activeColor.value,
    rgbDisplay: rgbDisplay.value,
    presets: props.presets,
    showPresets: props.showPresets,
    showCustomPicker: props.showCustomPicker,
    showEyeDropper: props.showEyeDropper,
    hasEyeDropper: hasEyeDropper.value,
    testId: props.testId,
    isCopied: isCopied.value,
  }));

  function handleTextInput(e: Event) {
    isTouched.value = true;
    const target = e.target as HTMLInputElement;
    let val = target.value.trim();
    if (val && !val.startsWith('#')) {
      val = `#${val}`;
    }
    modelValue.value = val;
    emits('validate', !isColorInvalid.value);
  }

  function handleBlur() {
    isTouched.value = true;
  }

  function handleNativePickerChange(e: Event) {
    isTouched.value = true;
    const target = e.target as HTMLInputElement;
    modelValue.value = target.value;
    emits('validate', true);
  }

  function openNativePicker() {
    if (props.disabled || props.readonly) return;
    nativeInputRef.value?.click();
  }

  async function openEyeDropper() {
    if (props.disabled || props.readonly || !props.showEyeDropper) return;
    isPopoverOpen.value = false;

    if (typeof window !== 'undefined' && 'EyeDropper' in window) {
      try {
        // @ts-expect-error EyeDropper is a modern Web API
        const eyeDropper = new window.EyeDropper();
        const result = await eyeDropper.open();
        if (result?.sRGBHex) {
          isTouched.value = true;
          modelValue.value = result.sRGBHex;
          emits('validate', true);
        }
      } catch {
        // User canceled eyedropper
      }
    } else {
      inPageEyeDropper.start((hex) => {
        isTouched.value = true;
        modelValue.value = hex;
        emits('validate', true);
      });
    }
  }

  function selectPreset(color: string) {
    if (props.disabled || props.readonly) return;
    isTouched.value = true;
    modelValue.value = color;
    emits('validate', true);
  }

  async function copyColor() {
    if (!modelValue.value) return;
    if (!(await copyToClipboard(modelValue.value))) return;
    isCopied.value = true;
    setTimeout(() => {
      isCopied.value = false;
    }, 1500);
  }

  provideColorField(
    reactive({
      ...toRefs(props),
      modelValue,
      activeColor,
      isValidHex,
      isColorInvalid,
      computedErrorMessage,
      showError,
      isPopoverOpen,
      isCopied,
      hasEyeDropper,
      shouldShowInput,
      shapeClass,
      rightPaddingClass,
      text,
      paletteProps,
      openNativePicker,
      openEyeDropper,
      copyColor,
      handleTextInput,
      handleBlur,
      selectPreset,
    }) as unknown as ColorFieldContext
  );
</script>

<template>
  <div :class="cn('relative', variant === 'default' ? 'w-full' : 'inline-flex items-center gap-3')">
    <!-- Hidden native color input (used by wheel trigger and popover custom picker) -->
    <input
      ref="nativeInputRef"
      type="color"
      :value="normalizedHex"
      tabindex="-1"
      aria-hidden="true"
      class="pointer-events-none sr-only absolute inset-0 size-0"
      :disabled="disabled || readonly"
      @input="handleNativePickerChange"
    />

    <!-- 1. Optional Trigger Slot Override (Replaces entire input/trigger) -->
    <div v-if="$slots.trigger" :class="cn('inline-flex items-center gap-3', wrapperClass)">
      <ColorPalettePopover
        v-model:open="isPopoverOpen"
        v-bind="paletteProps"
        @select-preset="selectPreset"
        @copy-color="copyColor"
        @open-native-picker="openNativePicker"
        @open-eye-dropper="openEyeDropper"
      >
        <template #trigger>
          <slot
            name="trigger"
            :color="activeColor"
            :is-valid="isValidHex"
            :is-invalid="isColorInvalid"
            :error-message="computedErrorMessage"
            :is-open="isPopoverOpen"
            :open-popover="() => (isPopoverOpen = true)"
            :close-popover="() => (isPopoverOpen = false)"
            :open-native-picker="openNativePicker"
            :open-eye-dropper="openEyeDropper"
            :disabled="disabled || readonly"
          />
        </template>
      </ColorPalettePopover>
    </div>

    <ColorWheelVariant v-else-if="variant === 'wheel'" v-bind="$attrs" />

    <!-- 3. Variant: Swatch (Single button swatch without text input) -->
    <ColorSwatchVariant v-else-if="variant === 'swatch'" v-bind="$attrs" />

    <!-- 4. Default: Standard text input with embedded swatch and full validation -->
    <ColorDefaultVariant v-else v-bind="$attrs">
      <template v-if="$slots.swatch" #swatch="slotProps">
        <slot name="swatch" v-bind="slotProps" />
      </template>
      <template v-if="$slots.actions" #actions="slotProps">
        <slot name="actions" v-bind="slotProps" />
      </template>
      <template v-if="$slots.error" #error="slotProps">
        <slot name="error" v-bind="slotProps" />
      </template>
    </ColorDefaultVariant>
  </div>

  <!-- In-Page Eyedropper Magnifier Overlay (Active when native EyeDropper API is unavailable) -->
  <Teleport to="body">
    <div
      v-if="inPageEyeDropper.isActive.value"
      data-eyedropper-ignore
      class="fixed inset-0 z-99999 select-none"
      :style="{ cursor: EYEDROPPER_PEN_CURSOR }"
    >
      <!-- Floating Magnifier Loupe Tracker -->
      <div
        data-eyedropper-ignore
        class="pointer-events-none fixed flex items-center gap-2.5 rounded-full border border-white/30 bg-neutral-900/90 py-1.5 ps-2 pe-3.5 shadow-2xl backdrop-blur-md transition-transform duration-75"
        :style="{
          left: `${inPageEyeDropper.cursorX.value + 16}px`,
          top: `${inPageEyeDropper.cursorY.value - 36}px`,
        }"
      >
        <span
          class="size-6 shrink-0 rounded-full border-2 border-white shadow-sm ring-1 ring-black/20"
          :style="{ backgroundColor: inPageEyeDropper.currentHex.value }"
        />
        <div class="flex flex-col">
          <span class="font-mono text-xs font-semibold tracking-wider text-white">
            {{ inPageEyeDropper.currentHex.value }}
          </span>
          <span class="text-[10px] text-neutral-300">{{ text.pickHint }}</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>
