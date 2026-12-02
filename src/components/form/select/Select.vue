<script
  setup
  lang="ts"
  generic="
    IsMultiple extends boolean,
    Option extends Record<string, unknown>,
    Value extends AcceptableValue,
    TOptionValue extends keyof Option | ((data: Option) => Value)
  "
>
  import { Combobox as UICombobox } from '@/components/ui/combobox';
  import type { AcceptableValue } from 'reka-ui';
  import { computed, useAttrs } from 'vue';
  import { FieldShell, useBaseSlots, useFieldModel } from '@/components/form/shared';
  import type { SelectProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<SelectProps<IsMultiple, Option, Value, TOptionValue>>(), {
    modelValue: undefined,
    defaultValue: undefined,
    placeholder: 'Select..',
    searchPlaceholder: 'Search..',
    size: 'default',
    multiple: undefined,
    disabled: false,
    readonly: false,
    showClear: false,
    searchable: false,
    emptyMessage: 'No results found',
    clearLabel: 'Clear selection',
    removeLabel: 'Remove {label}',
    maxSelectedLabels: 4,
    selectedItemsLabel: '{0} items selected',
    loading: false,
    name: undefined,
    label: undefined,
    description: undefined,
    containerClass: undefined,
  });

  const emits = defineEmits<{
    (e: 'update:modelValue', value: IsMultiple extends true ? Value[] : Value): void;
  }>();

  const { value: modelValue, bindings } = useFieldModel(props, emits);
  // The combobox types its model on its own generics. Bridging through the plain reka-ui value
  // type keeps this component compiling on every vue-tsc, without changing what is stored.
  const comboboxModel = computed({
    get: () => modelValue.value as AcceptableValue | AcceptableValue[] | undefined,
    set: (value) => {
      modelValue.value = value as typeof modelValue.value;
    },
  });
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
      <UICombobox
        v-model="comboboxModel"
        v-bind="{ ...$attrs, ...bindings, ...shell }"
        :options="options"
        :option-label="optionLabel"
        :option-value="optionValue"
        :placeholder="placeholder"
        :search-placeholder="searchPlaceholder"
        :size="size"
        :multiple="multiple"
        :disabled="disabled"
        :readonly="readonly"
        :show-clear="showClear"
        :searchable="searchable"
        :empty-message="emptyMessage"
        :clear-label="clearLabel"
        :remove-label="removeLabel"
        :max-selected-labels="maxSelectedLabels"
        :selected-items-label="selectedItemsLabel"
        :loading="loading"
        :test-id="testId"
      >
        <template v-for="slotName in baseSlots" :key="slotName" #[slotName]="slotProps">
          <slot :name="slotName" v-bind="slotProps ?? {}" />
        </template>
      </UICombobox>
    </template>
  </FieldShell>
</template>
