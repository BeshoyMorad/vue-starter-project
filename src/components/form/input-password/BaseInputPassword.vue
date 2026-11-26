<script setup lang="ts">
  import { ref, computed } from 'vue';
  import { useVModel } from '@vueuse/core';
  import BaseInputText from '@/components/form/input-text/BaseInputText.vue';
  import { Icon } from '@/components';
  import type { BaseInputPasswordProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<BaseInputPasswordProps>(), {
    modelValue: undefined,
    defaultValue: undefined,
    showLabel: 'Show password',
    hideLabel: 'Hide password',
  });

  const emits = defineEmits<{
    (e: 'update:modelValue', value: string | number): void;
  }>();

  const modelValue = useVModel(props, 'modelValue', emits, {
    passive: true,
    defaultValue: props.defaultValue,
  });

  const showPassword = ref(false);
  const inputType = computed(() => (showPassword.value ? 'text' : 'password'));
</script>

<template>
  <BaseInputText v-model="modelValue" v-bind="$attrs" :type="inputType" :test-id="testId">
    <template #right>
      <button
        type="button"
        class="text-text-disabled hover:text-text-default flex cursor-pointer items-center justify-center focus:outline-none"
        :aria-label="showPassword ? hideLabel : showLabel"
        :aria-pressed="showPassword"
        :data-test-id="`${testId}-toggle`"
        @click="showPassword = !showPassword"
      >
        <Icon
          :icon="showPassword ? 'hugeicons--view' : 'hugeicons--view-off-slash'"
          class="size-5"
        />
      </button>
    </template>
  </BaseInputText>
</template>
