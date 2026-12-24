<script setup lang="ts">
  import { FieldShell, useFieldModel } from '@/components/form/shared';
  import type { SliderProps } from './types';
  import BaseSlider from './BaseSlider.vue';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<SliderProps>(), {
    modelValue: undefined,
    defaultValue: undefined,
    range: false,
    min: 0,
    max: 100,
    step: 1,
    minStepsBetweenThumbs: 0,
    orientation: 'horizontal',
    inverted: false,
    dir: undefined,
    size: 'default',
    disabled: false,
    readonly: false,
    marks: undefined,
    showValue: false,
    formatValue: undefined,
    labels: undefined,
    class: undefined,
    id: undefined,
    name: undefined,
    label: undefined,
    description: undefined,
    containerClass: undefined,
  });

  const emits = defineEmits<{
    (e: 'update:modelValue', value: number | number[]): void;
    (e: 'commit', value: number | number[]): void;
  }>();

  // An untouched slider holds its minimum (both ends for a range), so a form submits what it shows.
  const empty = props.range ? [props.min, props.max] : props.min;
  const { value: modelValue, bindings } = useFieldModel(props, emits, empty);
</script>

<template>
  <FieldShell
    :id="id"
    :required="required"
    :label="label"
    :name="name"
    :description="description"
    :container-class="containerClass"
  >
    <template #default="shell">
      <BaseSlider
        v-model="modelValue"
        v-bind="{ ...$attrs, ...bindings, ...shell }"
        :range="range"
        :min="min"
        :max="max"
        :step="step"
        :min-steps-between-thumbs="minStepsBetweenThumbs"
        :orientation="orientation"
        :inverted="inverted"
        :dir="dir"
        :size="size"
        :disabled="disabled"
        :readonly="readonly"
        :marks="marks"
        :show-value="showValue"
        :format-value="formatValue"
        :labels="labels"
        :class="props.class"
        :test-id="testId"
        @commit="(value) => emits('commit', value)"
      />
    </template>
  </FieldShell>
</template>
