<script lang="ts">
  import type { HTMLAttributes } from 'vue';
  import type { ChartConfig } from '.';
  import { useId } from 'reka-ui';
  import { computed, toRefs } from 'vue';
  import { cn } from '@/utils';
  import { provideChartContext } from '.';
  import ChartStyle from './ChartStyle.vue';
</script>

<script setup lang="ts">
  const props = defineProps<{
    id?: HTMLAttributes['id'];
    class?: HTMLAttributes['class'];
    config: ChartConfig;
    cursor?: boolean;
  }>();

  defineSlots<{
    default: {
      id: string;
      config: ChartConfig;
    };
  }>();

  const { config } = toRefs(props);
  const uniqueId = useId();
  const chartId = computed(() => `chart-${props.id || uniqueId.replace(/:/g, '')}`);

  provideChartContext({
    id: uniqueId,
    config,
  });
</script>

<template>
  <div
    data-slot="chart"
    :data-chart="chartId"
    :class="
      cn(
        `[&_.tick_text]:fill-text-caption! [&_.tick_line]:stroke-border-default/50! [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border-default [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border-default [&_.recharts-radial-bar-background-sector]:fill-bg-default [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-bg-default [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border-default flex aspect-video h-full w-full flex-col justify-center text-xs **:data-vis-single-container:h-full **:data-vis-single-container:w-full **:data-vis-xy-container:h-full **:data-vis-xy-container:w-full [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden`,
        props.class
      )
    "
    :style="{
      '--vis-tooltip-padding': '0px',
      '--vis-tooltip-background-color': 'transparent',
      '--vis-tooltip-border-color': 'transparent',
      '--vis-tooltip-text-color': 'none',
      '--vis-tooltip-shadow-color': 'none',
      '--vis-tooltip-backdrop-filter': 'none',
      '--vis-crosshair-circle-stroke-color': '#0000',
      '--vis-crosshair-line-stroke-width': cursor ? '1px' : '0px',
      '--vis-font-family': 'var(--font-sans)',
    }"
  >
    <slot :id="uniqueId" :config="config" />
    <ChartStyle :id="chartId" />
  </div>
</template>
