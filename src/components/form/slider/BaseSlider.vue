<script setup lang="ts">
  import { computed } from 'vue';
  import { cn } from '@/utils';
  import { useFieldId } from '@/components/form/shared';
  import { Slider, type SliderMark } from '@/components/ui/slider';
  import { mergeLabels } from '@/utils/labels';
  import { defaultSliderLabels } from './labels';
  import type { BaseSliderProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<BaseSliderProps>(), {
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
  });

  const emits = defineEmits<{
    (e: 'update:modelValue', value: number | number[]): void;
    /** The user let go of the thumb: one request per drag instead of one per step. */
    (e: 'commit', value: number | number[]): void;
  }>();

  const text = computed(() => mergeLabels(defaultSliderLabels, props.labels));
  const resolvedId = useFieldId(props);

  const isRange = computed(
    () => props.range || Array.isArray(props.modelValue ?? props.defaultValue)
  );
  const clamp = (value: number) => Math.min(props.max, Math.max(props.min, value));

  // The value the slider shows: always a list for the control, a number again for a single slider.
  const current = computed<number[]>(() => {
    const raw = props.modelValue ?? props.defaultValue;
    if (Array.isArray(raw)) return raw.map(clamp);
    if (typeof raw === 'number' && Number.isFinite(raw))
      return isRange.value ? [clamp(raw), props.max] : [clamp(raw)];
    return isRange.value ? [props.min, props.max] : [props.min];
  });

  const fromControl = (value: number[] | undefined): number | number[] | undefined => {
    if (!value) return undefined;
    return isRange.value ? value : value[0];
  };

  const update = (value: number[] | undefined) => {
    if (props.readonly || props.disabled) return;
    const next = fromControl(value);
    if (next !== undefined) emits('update:modelValue', next);
  };
  const commit = (value: number[]) => {
    if (props.readonly || props.disabled) return;
    const next = fromControl(value);
    if (next !== undefined) emits('commit', next);
  };

  // Labels on every tick would overlap: label every n-th tick, n being a divisor of the step count
  // near steps / 5, so the first and last tick are always labelled.
  const labelEvery = (steps: number) => {
    let every = Math.max(1, Math.ceil(steps / 5));
    while (steps % every !== 0) every += 1;
    return every;
  };

  const format = (value: number) => props.formatValue?.(value) ?? String(value);
  const valueText = computed(() =>
    current.value.length === 2
      ? `${format(current.value[0] ?? props.min)} – ${format(current.value[1] ?? props.max)}`
      : format(current.value[0] ?? props.min)
  );

  const resolvedMarks = computed<SliderMark[] | undefined>(() => {
    if (!props.marks) return undefined;
    if (props.marks === true) {
      const steps = Math.floor((props.max - props.min) / props.step);
      if (steps < 1 || steps > 20) return undefined;
      const every = labelEvery(steps);
      return Array.from({ length: steps + 1 }, (_, index) => {
        const value = props.min + index * props.step;
        return index % every === 0 ? { value, label: format(value) } : { value };
      });
    }
    return props.marks.map((mark) =>
      typeof mark === 'number' ? { value: mark, label: format(mark) } : mark
    );
  });

  const thumbLabels = computed(() =>
    current.value.length === 2 ? [text.value.from, text.value.to] : [props.labels?.value]
  );
  const ariaText = (value: number) => format(value);
</script>

<template>
  <div :class="cn('w-full', orientation === 'vertical' && 'h-full w-auto', props.class)">
    <output
      v-if="showValue"
      :for="resolvedId"
      :data-test-id="`${testId}-value`"
      class="text-text-secondary mb-1 block text-end text-sm tabular-nums"
    >
      {{ valueText }}
    </output>

    <Slider
      :id="resolvedId"
      v-bind="$attrs"
      :model-value="current"
      :min="min"
      :max="max"
      :step="step"
      :min-steps-between-thumbs="minStepsBetweenThumbs"
      :orientation="orientation"
      :inverted="inverted"
      :dir="dir"
      :size="size"
      :disabled="disabled"
      :marks="resolvedMarks"
      :thumb-labels="thumbLabels"
      :value-text="ariaText"
      :data-test-id="testId"
      :aria-readonly="readonly || undefined"
      @update:model-value="update"
      @value-commit="commit"
    />
  </div>
</template>
