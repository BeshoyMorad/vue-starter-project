<script setup lang="ts">
  import type { SliderRootEmits, SliderRootProps } from 'reka-ui';
  import type { HTMLAttributes } from 'vue';
  import { computed } from 'vue';
  import { reactiveOmit } from '@vueuse/core';
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack, useForwardPropsEmits } from 'reka-ui';
  import { cva } from 'class-variance-authority';
  import { cn } from '@/utils';
  import type { SliderMark } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  interface SliderProps extends SliderRootProps {
    class?: HTMLAttributes['class'];
    size?: 'small' | 'default' | 'large';
    /** One accessible name per thumb (a range has two: "Minimum", "Maximum"). */
    thumbLabels?: (string | undefined)[];
    /** The text a screen reader says for a value, e.g. `$20`. */
    valueText?: (value: number, index: number) => string;
    /** Ticks along the track, each with an optional label. */
    marks?: SliderMark[];
  }

  const props = withDefaults(defineProps<SliderProps>(), {
    class: undefined,
    size: 'default',
    thumbLabels: undefined,
    valueText: undefined,
    marks: undefined,
    min: 0,
    max: 100,
    step: 1,
    orientation: 'horizontal',
    modelValue: undefined,
    defaultValue: undefined,
    dir: undefined,
  });

  const emits = defineEmits<SliderRootEmits>();

  const rootVariants = cva(
    'relative flex touch-none items-center select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:flex-col aria-invalid:[&_[data-slot=slider-thumb]]:border-border-danger',
    {
      variants: {
        size: {
          small: 'data-[orientation=horizontal]:h-4 data-[orientation=vertical]:w-4',
          default: 'data-[orientation=horizontal]:h-5 data-[orientation=vertical]:w-5',
          large: 'data-[orientation=horizontal]:h-6 data-[orientation=vertical]:w-6',
        },
      },
      defaultVariants: { size: 'default' },
    }
  );

  const trackVariants = cva(
    'bg-bg-pressed relative grow overflow-hidden rounded-full data-[orientation=vertical]:h-full',
    {
      variants: {
        size: {
          small: 'data-[orientation=horizontal]:h-1 data-[orientation=vertical]:w-1',
          default: 'data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5',
          large: 'data-[orientation=horizontal]:h-2 data-[orientation=vertical]:w-2',
        },
      },
      defaultVariants: { size: 'default' },
    }
  );

  const thumbVariants = cva(
    'bg-bg-surface border-bg-primary-default block shrink-0 rounded-full border-2 shadow-xs transition-[box-shadow] outline-none hover:ring-4 hover:ring-bg-primary-default/20 focus-visible:ring-4 focus-visible:ring-border-ring/50 disabled:pointer-events-none',
    {
      variants: {
        size: { small: 'size-3.5', default: 'size-4', large: 'size-5' },
      },
      defaultVariants: { size: 'default' },
    }
  );

  const delegatedProps = reactiveOmit(
    props,
    'class',
    'size',
    'thumbLabels',
    'valueText',
    'marks',
    'dir'
  );
  const forwarded = useForwardPropsEmits(delegatedProps, emits);

  const direction = computed(
    () =>
      props.dir ??
      (typeof document !== 'undefined' && document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr')
  );
  const thumbCount = computed(() => (props.modelValue ?? props.defaultValue ?? [props.min]).length);
  const values = computed(() => props.modelValue ?? props.defaultValue ?? [props.min]);
  const isVertical = computed(() => props.orientation === 'vertical');

  const percent = (value: number) => {
    const span = props.max - props.min || 1;
    const raw = ((value - props.min) / span) * 100;
    return Math.min(100, Math.max(0, props.inverted ? 100 - raw : raw));
  };
  // Logical offset: in a right-to-left page the slider also starts at the right edge.
  const markStyle = (value: number) =>
    isVertical.value
      ? { bottom: `${percent(value)}%` }
      : { insetInlineStart: `${percent(value)}%` };
  const rowHeight = computed(() => ({ small: 'h-4', default: 'h-5', large: 'h-6' })[props.size]);
  const hasMarkLabels = computed(() => props.marks?.some((mark) => mark.label));
</script>

<template>
  <div
    data-slot="slider-wrapper"
    :class="
      cn(
        'relative w-full',
        isVertical && 'h-full w-auto',
        hasMarkLabels && !isVertical && 'pb-6',
        hasMarkLabels && isVertical && 'pe-10'
      )
    "
  >
    <SliderRoot
      data-slot="slider"
      v-bind="{ ...$attrs, ...forwarded }"
      :dir="direction"
      :class="cn(rootVariants({ size }), props.class)"
    >
      <SliderTrack data-slot="slider-track" :class="trackVariants({ size })">
        <SliderRange
          data-slot="slider-range"
          class="bg-bg-primary-default absolute data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderTrack>
      <SliderThumb
        v-for="(_, index) in thumbCount"
        :key="index"
        data-slot="slider-thumb"
        :aria-label="thumbLabels?.[index]"
        :aria-valuetext="valueText?.(values[index] ?? props.min, index)"
        :class="thumbVariants({ size })"
      />
    </SliderRoot>

    <div
      v-if="marks?.length"
      data-slot="slider-marks"
      aria-hidden="true"
      :class="
        cn('pointer-events-none absolute', isVertical ? 'inset-y-0 end-0 w-8' : 'inset-x-0 top-0')
      "
    >
      <span
        v-for="mark in marks"
        :key="mark.value"
        :style="markStyle(mark.value)"
        :class="
          cn(
            'absolute flex items-center',
            isVertical
              ? 'start-0 translate-y-1/2 flex-row gap-2'
              : 'top-0 -translate-x-1/2 flex-col rtl:translate-x-1/2'
          )
        "
      >
        <span :class="cn('flex items-center', !isVertical && rowHeight)">
          <span class="bg-border-base block size-1 rounded-full" />
        </span>
        <span v-if="mark.label" class="text-text-secondary text-xs whitespace-nowrap">
          {{ mark.label }}
        </span>
      </span>
    </div>
  </div>
</template>
