<script
  setup
  lang="ts"
  generic="
    IsMultiple extends boolean,
    Option extends Record<string, unknown>,
    Value extends AcceptableValue,
    OptionValue extends keyof Option | ((data: Option) => Value)
  "
>
  import BaseInfiniteScrollSelect from './BaseInfiniteScrollSelect.vue';
  import type { AcceptableValue } from 'reka-ui';
  import { computed, useAttrs } from 'vue';
  import { FieldShell, useBaseSlots, useFieldModel } from '@/components/form/shared';
  import type { InfiniteScrollSelectProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(
    defineProps<InfiniteScrollSelectProps<IsMultiple, Option, Value, OptionValue>>(),
    {
      modelValue: undefined,
      defaultValue: undefined,
      paginationType: 'offset',
      limit: 10,
      initialFilters: undefined,
      query: undefined,
      disabled: false,
      multiple: undefined,
      size: 'default',
      optionLabel: 'name',
      optionValue: (data: Option) => data.id as Value,
      placeholder: undefined,
      showClear: true,
      clearLabel: undefined,
      removeLabel: undefined,
      searchable: false,
      initialOptions: () => [],
      maxSelectedLabels: 4,
      excludeValues: () => [],
      name: undefined,
      label: undefined,
      description: undefined,
      containerClass: '',
    }
  );

  const emits = defineEmits<{
    (e: 'update:modelValue', value: IsMultiple extends true ? Value[] : Value): void;
    (e: 'selected', option: Option | Option[] | undefined): void;
  }>();

  const { value: modelValue, bindings } = useFieldModel(props, emits);

  const baseSlots = useBaseSlots();
  const attrs = useAttrs();
  const attrId = computed(() => (typeof attrs.id === 'string' ? attrs.id : undefined));
</script>

<template>
  <FieldShell
    :id="attrId"
    :required="required"
    :name="name"
    :label="label"
    :description="description"
    :container-class="containerClass"
  >
    <template v-if="$slots['label-action']" #label-action>
      <slot name="label-action" />
    </template>

    <template #default="shell">
      <BaseInfiniteScrollSelect
        v-model="modelValue"
        v-bind="{ ...$attrs, ...bindings, ...shell }"
        :class="props.class"
        :endpoint="endpoint"
        :query-key="queryKey"
        :limit="limit"
        :initial-filters="initialFilters"
        :query="query"
        :disabled="disabled"
        :option-label="optionLabel"
        :option-value="optionValue"
        :placeholder="placeholder"
        :size="size"
        :show-clear="showClear"
        :searchable="searchable"
        :initial-options="initialOptions"
        :multiple="multiple"
        :max-selected-labels="maxSelectedLabels"
        :clear-label="clearLabel"
        :remove-label="removeLabel"
        :exclude-values="excludeValues"
        :test-id="testId"
        @selected="(opt) => emits('selected', opt)"
      >
        <template v-for="slotName in baseSlots" :key="slotName" #[slotName]="slotProps">
          <slot :name="slotName" v-bind="slotProps ?? {}" />
        </template>
      </BaseInfiniteScrollSelect>
    </template>
  </FieldShell>
</template>
