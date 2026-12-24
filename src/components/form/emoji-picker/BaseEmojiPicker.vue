<script setup lang="ts">
  import { computed, ref, useAttrs } from 'vue';
  import { useVModel } from '@vueuse/core';
  import { Popover, Button, Icon } from '@/components';
  import { useFieldId } from '@/components/form/shared';
  import { inputVariants } from '@/components/ui/input';
  import { cn } from '@/utils';
  import { fillLabel, mergeLabels } from '@/utils/labels';
  import EmojiPickerPanel from './EmojiPickerPanel.vue';
  import { defaultEmojiPickerLabels } from './labels';
  import type { EmojiSelection, SkinTone } from './emojiData';
  import type { BaseEmojiPickerProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<BaseEmojiPickerProps>(), {
    modelValue: undefined,
    defaultValue: undefined,
    placeholder: undefined,
    clearable: false,
    disabled: false,
    readonly: false,
    size: 'default',
    closeOnSelect: true,
    locale: 'en',
    columns: 8,
    skinTone: undefined,
    hideSkinTones: false,
    recent: true,
    recentKey: undefined,
    exclude: () => [],
    labels: undefined,
    class: undefined,
    id: undefined,
  });

  const emits = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    /** The emoji, its name and its code, for a project that stores more than the character. */
    (e: 'select', value: EmojiSelection): void;
    (e: 'update:skinTone', value: SkinTone): void;
  }>();

  const attrs = useAttrs();
  const resolvedId = useFieldId(props);
  const text = computed(() => mergeLabels(defaultEmojiPickerLabels, props.labels));
  const modelValue = useVModel(props, 'modelValue', emits, {
    passive: true,
    defaultValue: props.defaultValue ?? '',
  });
  const open = ref(false);

  const isInvalid = computed(
    () => attrs['aria-invalid'] === 'true' || attrs['aria-invalid'] === true
  );
  const locked = computed(() => props.disabled || props.readonly);
  const heights = { small: 'h-8', default: 'h-10', large: 'h-12' } as const;

  const onSelect = (selection: EmojiSelection) => {
    modelValue.value = selection.emoji;
    emits('select', selection);
    if (props.closeOnSelect) open.value = false;
  };
  const clear = () => {
    modelValue.value = '';
  };
</script>

<template>
  <div :class="cn('relative w-full', props.class)">
    <Popover v-model:open="open" align="start" class="w-auto p-0" :show-arrow="true">
      <template #trigger>
        <Button
          :id="resolvedId"
          v-bind="{ ...attrs, class: undefined }"
          type="button"
          kind="ghost"
          :aria-invalid="isInvalid || undefined"
          :aria-label="
            modelValue ? fillLabel(text.chosen, { emoji: modelValue }) : text.placeholder
          "
          :disabled="locked"
          :test-id="testId"
          :class="
            cn(
              inputVariants(),
              'aria-invalid:focus:ring-danger-300 inline-flex w-full justify-start px-2 py-2 text-sm hover:bg-transparent',
              heights[size],
              clearable && modelValue && !locked && 'pe-9',
              !modelValue && 'text-text-disabled',
              // Read-only shows the value at full strength, unlike disabled.
              readonly && !disabled && 'disabled:opacity-100'
            )
          "
        >
          <span v-if="modelValue" class="text-xl leading-none" aria-hidden="true">{{
            modelValue
          }}</span>
          <template v-else>
            <Icon icon="hugeicons--smile" class="text-text-disabled me-2 size-5" />
            <span>{{ placeholder ?? text.placeholder }}</span>
          </template>
        </Button>
      </template>

      <EmojiPickerPanel
        :model-value="modelValue"
        :locale="locale"
        :columns="columns"
        :skin-tone="skinTone"
        :hide-skin-tones="hideSkinTones"
        :recent="recent"
        :recent-key="recentKey"
        :exclude="exclude"
        :labels="labels"
        :test-id="`${testId}-panel`"
        @select="onSelect"
        @update:skin-tone="(value) => emits('update:skinTone', value)"
      />
    </Popover>

    <button
      v-if="clearable && modelValue && !locked"
      type="button"
      :aria-label="text.clear"
      :data-test-id="`${testId}-clear`"
      class="text-text-caption hover:text-text-default focus-visible:ring-border-primary absolute inset-e-2 top-1/2 -translate-y-1/2 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
      @click="clear"
    >
      <Icon icon="hugeicons--cancel-01" class="size-4" aria-hidden="true" />
    </button>
  </div>
</template>
