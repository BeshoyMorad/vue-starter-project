<script setup lang="ts">
  import { computed, useAttrs } from 'vue';
  import { FieldShell, useFieldModel } from '@/components/form/shared';
  import BasePhoneInput from './BasePhoneInput.vue';
  import type { PhoneInputProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<PhoneInputProps>(), {
    modelValue: undefined,
    defaultCountry: 'US',
    placeholder: '000 000 0000',
    labels: undefined,
    disabled: false,
    showClear: false,
    name: undefined,
    label: undefined,
    description: undefined,
    containerClass: undefined,
  });

  const emits = defineEmits<{
    (e: 'update:modelValue', value: string): void;
  }>();

  const { value: modelValue, bindings } = useFieldModel(props, emits, '');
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
      <BasePhoneInput
        v-model="modelValue"
        v-bind="{ ...$attrs, ...bindings, ...shell }"
        :default-country="defaultCountry"
        :disabled="disabled"
        :placeholder="placeholder"
        :show-clear="showClear"
        :labels="labels"
        :test-id="testId"
      />
    </template>
  </FieldShell>
</template>
