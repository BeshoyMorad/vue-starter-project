import { computed, watch, type Ref } from 'vue';

interface SelectionProps<Option> {
  options?: Option[];
  optionLabel: string;
  optionValue?: unknown;
  multiple?: boolean;
}

export interface SelectedChip {
  value: unknown;
  label: string;
  data: unknown;
}

/**
 * Maps the selected value(s) to labels and options. Keeps the last option seen for each value, so
 * a selection still shows its label after `options` changes (e.g. a new search result page).
 */
export function useComboboxSelection<Option extends Record<string, unknown>>(
  props: SelectionProps<Option>,
  modelValue: Ref<unknown>,
  onSelected: (option: Option | Option[] | undefined) => void
) {
  const getOptionValue = (option: Option): unknown =>
    typeof props.optionValue === 'function'
      ? props.optionValue(option)
      : option[(props.optionValue ?? 'id') as keyof Option];

  const getOptionLabel = (option: Option): string =>
    option[props.optionLabel as keyof Option] == null
      ? ''
      : String(option[props.optionLabel as keyof Option]);

  const selectedCache = new Map<unknown, Option>();

  const findOption = (val: unknown): Option | undefined => {
    const match = props.options?.find((o) => getOptionValue(o) === val);
    if (match) selectedCache.set(val, match);
    return match || selectedCache.get(val);
  };

  const selectedLabel = computed(() => {
    const val = modelValue.value;
    if (!val) return '';
    const option = findOption(val);
    return option ? getOptionLabel(option) : String(val);
  });

  const selectedOption = computed(() => {
    const val = modelValue.value;
    return props.multiple || !val ? undefined : findOption(val);
  });

  const selectedChips = computed<SelectedChip[]>(() => {
    if (!props.multiple || !Array.isArray(modelValue.value)) return [];
    return modelValue.value.map((val) => {
      const option = findOption(val);
      return { value: val, label: option ? getOptionLabel(option) : String(val), data: option };
    });
  });

  // One option for a single select, the list of options for `multiple`.
  const selectedValue = computed<Option | Option[] | undefined>(() =>
    props.multiple
      ? selectedChips.value
          .map((chip) => chip.data as Option | undefined)
          .filter((o): o is Option => !!o)
      : selectedOption.value
  );
  watch(selectedValue, (value) => onSelected(value), { immediate: true });

  const hasValue = computed(() =>
    props.multiple
      ? Array.isArray(modelValue.value) && modelValue.value.length > 0
      : Boolean(modelValue.value)
  );

  return { getOptionValue, getOptionLabel, selectedLabel, selectedOption, selectedChips, hasValue };
}
