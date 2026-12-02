<script setup lang="ts">
  import { computed, useAttrs } from 'vue';
  import { FieldShell, useFieldModel } from '@/components/form/shared';
  import BaseInputPassword from './BaseInputPassword.vue';
  import type { InputPasswordProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<InputPasswordProps>(), {
    modelValue: undefined,
    defaultValue: undefined,
    showLabel: undefined,
    hideLabel: undefined,
    name: undefined,
    label: undefined,
    description: undefined,
    containerClass: undefined,
  });

  const emits = defineEmits<{
    (e: 'update:modelValue', value: string | number): void;
  }>();

  const { value: modelValue, bindings } = useFieldModel(props, emits);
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
      <BaseInputPassword
        v-model="modelValue"
        v-bind="{ ...$attrs, ...bindings, ...shell }"
        :test-id="testId"
        :show-label="showLabel"
        :hide-label="hideLabel"
      />
    </template>
  </FieldShell>
</template>
