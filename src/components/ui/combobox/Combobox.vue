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
  import { computed, type HtmlHTMLAttributes } from 'vue';
  import { useForwardProps, type AcceptableValue, type ComboboxRootProps } from 'reka-ui';
  import { Icon } from '@/components';
  import { cn } from '@/utils';
  import { fillLabel } from '@/utils/labels';
  import { reactiveOmit } from '@vueuse/core';
  import ComboboxAnchor from './ComboboxAnchor.vue';
  import ComboboxCancel from './ComboboxCancel.vue';
  import ComboboxContent from './ComboboxContent.vue';
  import ComboboxEmpty from './ComboboxEmpty.vue';
  import ComboboxInput from './ComboboxInput.vue';
  import ComboboxItem from './ComboboxItem.vue';
  import ComboboxItemIndicator from './ComboboxItemIndicator.vue';
  import ComboboxPortal from './ComboboxPortal.vue';
  import ComboboxRoot from './ComboboxRoot.vue';
  import ComboboxTrigger from './ComboboxTrigger.vue';
  import ComboboxViewport from './ComboboxViewport.vue';
  import { iconSizesMap, rootBaseClass, sizeClasses } from './comboboxStyles';
  import { useComboboxSelection } from './useComboboxSelection';

  interface Props extends ComboboxRootProps {
    testId: string;
    options: Option[];
    optionLabel: string;
    optionValue: TOptionValue | ((data: Option) => TOptionValue);
    placeholder?: string;
    searchPlaceholder?: string;
    size?: 'small' | 'default' | 'large';
    multiple?: boolean;
    disabled?: boolean;
    readonly?: boolean;
    showClear?: boolean;
    searchable?: boolean;
    class?: HtmlHTMLAttributes['class'];
    emptyMessage?: string;
    clearLabel?: string;
    /** `{label}` is the selected item's label. */
    removeLabel?: string;
    maxSelectedLabels?: number;
    selectedItemsLabel?: string;
    loading?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    size: 'default',
    placeholder: 'Select..',
    searchPlaceholder: 'Search..',
    class: '',
    emptyMessage: 'No results found',
    clearLabel: 'Clear selection',
    removeLabel: 'Remove {label}',
    maxSelectedLabels: 4,
    selectedItemsLabel: '{0} items selected',
    showClear: true,
    searchable: false,
  });

  const emits = defineEmits<{
    selected: [value: Option | Option[] | undefined];
  }>();

  const delegatedProps = reactiveOmit(
    props,
    'options',
    'optionLabel',
    'optionValue',
    'placeholder',
    'searchPlaceholder',
    'size',
    'multiple',
    'disabled',
    'readonly',
    'showClear',
    'searchable',
    'class',
    'testId',
    'emptyMessage',
    'clearLabel',
    'removeLabel',
    'maxSelectedLabels',
    'selectedItemsLabel'
  );

  const forwarded = useForwardProps(delegatedProps);
  const modelValue = defineModel<IsMultiple extends true ? Value[] : Value>();
  const search = defineModel<string>('search', { default: '' });

  const { getOptionValue, getOptionLabel, selectedLabel, selectedOption, selectedChips, hasValue } =
    useComboboxSelection<Option>(props, modelValue, (option) => emits('selected', option));

  const showSelectedItemsLabel = computed(
    () => props.multiple && selectedChips.value.length > props.maxSelectedLabels
  );
  const selectedItemsLabelText = computed(() =>
    props.selectedItemsLabel.replace(/\{0\}/g, String(selectedChips.value.length))
  );
  const isEmpty = computed(() =>
    props.multiple ? selectedChips.value.length === 0 : selectedLabel.value.length === 0
  );

  const removeChip = (val: unknown) => {
    if (props.multiple && Array.isArray(modelValue.value)) {
      modelValue.value = modelValue.value.filter((i) => i !== val) as IsMultiple extends true
        ? Value[]
        : Value;
    }
  };

  const isLocked = computed(() => props.disabled || props.readonly);

  const rootClass = computed(() =>
    cn(
      rootBaseClass,
      (props.readonly || props.disabled) &&
        'pointer-events-none cursor-default bg-bg-disabled text-text-disabled',
      props.class
    )
  );

  const triggerClass = computed(() =>
    cn(
      sizeClasses[props.size ?? 'default'],
      props.multiple && hasValue.value && 'h-auto min-h-10 py-1',
      props.multiple && 'overflow-hidden'
    )
  );
</script>

<template>
  <ComboboxRoot
    v-bind="forwarded"
    v-model="modelValue"
    :multiple="multiple"
    :disabled="disabled"
    :reset-model-value-on-clear="showClear"
    :as-child="true"
    @update:open="
      (val) => {
        if (!val) search = '';
      }
    "
  >
    <ComboboxAnchor :class="rootClass" :data-test-id="testId" :aria-readonly="readonly">
      <ComboboxTrigger :class="triggerClass" :disabled="isLocked">
        <span
          v-if="isEmpty"
          class="text-text-disabled block min-w-0 flex-1 grow truncate text-start font-medium"
          data-empty="true"
        >
          {{ placeholder }}
        </span>

        <span
          v-else-if="multiple && showSelectedItemsLabel"
          class="text-text-default block min-w-0 flex-1 grow truncate text-start text-sm font-medium"
        >
          {{ selectedItemsLabelText }}
        </span>

        <span
          v-else-if="multiple"
          v-for="chip in selectedChips"
          :key="String(chip.value)"
          @click.stop
        >
          <slot name="chip" :chip="chip" :remove="() => removeChip(chip.value)">
            <span
              class="bg-bg-default text-text-default inline-flex max-w-full shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-sm"
            >
              <span class="max-w-24 truncate">{{ chip.label }}</span>
              <button
                v-if="!isLocked"
                type="button"
                class="text-text-default hover:text-text-default inline-flex shrink-0 items-center justify-center rounded-sm"
                :aria-label="fillLabel(removeLabel, { label: chip.label })"
                @click.stop="removeChip(chip.value)"
              >
                <Icon test-id="combobox-chip-remove-icon" icon="hugeicons--cancel-circle" />
              </button>
            </span>
          </slot>
        </span>

        <span v-else class="block min-w-0 flex-1 grow truncate text-start font-medium">
          <slot
            name="value"
            :value="modelValue"
            :label="selectedLabel"
            :selected-option="selectedOption"
          >
            {{ selectedLabel }}
          </slot>
        </span>

        <span class="ms-auto" />

        <Icon
          v-if="loading"
          test-id="combobox-loading-icon"
          icon="hugeicons--loading-03"
          class="animate-spin"
          :size="iconSizesMap[props.size ?? 'default']"
        />

        <ComboboxCancel v-if="showClear && hasValue && !readonly" :aria-label="clearLabel">
          <Icon
            test-id="combobox-clear-icon"
            icon="hugeicons--cancel-01"
            class="text-text-placeholder cursor-pointer"
            :size="iconSizesMap[props.size ?? 'default']"
          />
        </ComboboxCancel>

        <slot name="dropdownicon">
          <Icon
            test-id="combobox-dropdown-icon"
            icon="hugeicons--arrow-down-01"
            class="text-text-placeholder pointer-events-none shrink-0"
            :size="iconSizesMap[props.size ?? 'default']"
          />
        </slot>
      </ComboboxTrigger>
    </ComboboxAnchor>

    <ComboboxPortal>
      <ComboboxContent position="popper" :side-offset="4">
        <div v-if="searchable" class="relative shrink-0 px-2 pt-2 pb-1">
          <div class="relative">
            <ComboboxInput
              v-model="search"
              :display-value="() => ''"
              :placeholder="props.searchPlaceholder"
            />
            <span class="pointer-events-none absolute end-3 top-1/2 z-1 -mt-2 leading-none">
              <Icon
                test-id="combobox-filter-icon"
                icon="hugeicons--search-02"
                class="text-text-placeholder"
                :size="iconSizesMap[props.size ?? 'default']"
              />
            </span>
          </div>
        </div>

        <ComboboxViewport>
          <ComboboxEmpty>{{ emptyMessage }}</ComboboxEmpty>

          <slot
            name="options"
            :get-option-value="getOptionValue"
            :get-option-label="getOptionLabel"
            :is-locked="isLocked"
          >
            <div class="max-h-62 overflow-auto">
              <ComboboxItem
                v-for="option in options"
                :key="String(getOptionValue(option))"
                :value="getOptionValue(option) ?? ''"
                :text-value="getOptionLabel(option)"
                :class="multiple && 'group gap-2'"
                :disabled="isLocked"
              >
                <span
                  v-if="multiple"
                  class="border-border-default bg-bg-surface group-data-[state=checked]:border-bg-primary-default group-data-[state=checked]:bg-bg-primary-default relative flex size-4 shrink-0 items-center justify-center rounded border transition-colors"
                  aria-hidden="true"
                >
                  <ComboboxItemIndicator class="flex items-center justify-center">
                    <Icon
                      test-id="combobox-item-check-icon"
                      icon="hugeicons--tick-02"
                      class="text-text-base size-3"
                    />
                  </ComboboxItemIndicator>
                </span>

                <span class="flex-1 truncate">{{ getOptionLabel(option) }}</span>

                <ComboboxItemIndicator v-if="!multiple" class="shrink-0">
                  <Icon
                    test-id="combobox-item-check-icon"
                    icon="hugeicons--tick-02"
                    class="text-text-default size-4"
                  />
                </ComboboxItemIndicator>
              </ComboboxItem>
            </div>
          </slot>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
