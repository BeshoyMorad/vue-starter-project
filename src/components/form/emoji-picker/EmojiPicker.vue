<script setup lang="ts">
  import { FieldShell, useFieldModel } from '@/components/form/shared';
  import BaseEmojiPicker from './BaseEmojiPicker.vue';
  import type { EmojiPickerProps, EmojiSelection, SkinTone } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<EmojiPickerProps>(), {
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
    name: undefined,
    label: undefined,
    description: undefined,
    containerClass: undefined,
  });

  const emits = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    (e: 'select', value: EmojiSelection): void;
    (e: 'update:skinTone', value: SkinTone): void;
  }>();

  // An untouched field holds an empty string, so a form submits what it shows.
  const { value: modelValue, bindings } = useFieldModel(props, emits, '');
</script>

<template>
  <FieldShell
    :id="id"
    :required="required"
    :name="name"
    :label="label"
    :description="description"
    :container-class="containerClass"
  >
    <template #default="shell">
      <BaseEmojiPicker
        v-model="modelValue"
        v-bind="{ ...$attrs, ...bindings, ...shell }"
        :placeholder="placeholder"
        :clearable="clearable"
        :disabled="disabled"
        :readonly="readonly"
        :size="size"
        :close-on-select="closeOnSelect"
        :locale="locale"
        :columns="columns"
        :skin-tone="skinTone"
        :hide-skin-tones="hideSkinTones"
        :recent="recent"
        :recent-key="recentKey"
        :exclude="exclude"
        :labels="labels"
        :class="props.class"
        :test-id="testId"
        @select="(value) => emits('select', value)"
        @update:skin-tone="(value) => emits('update:skinTone', value)"
      />
    </template>
  </FieldShell>
</template>
