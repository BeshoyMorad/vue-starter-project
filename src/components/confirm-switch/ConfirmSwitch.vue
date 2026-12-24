<script setup lang="ts">
  import { computed, ref, useId } from 'vue';
  import { ConfirmDialog } from '@/components';
  import { Switch } from '@/components/ui/switch';
  import { cn } from '@/utils';
  import type { ConfirmSwitchProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<ConfirmSwitchProps>(), {
    label: undefined,
    size: 'default',
    disabled: false,
    confirmOn: undefined,
    confirmOff: undefined,
    confirmAction: undefined,
  });

  const model = defineModel<boolean>({ default: false });

  const emit = defineEmits<{
    /** The user confirmed and (when there is a `confirmAction`) it succeeded; the switch has changed. */
    (e: 'confirm', next: boolean): void;
    /** The user closed the dialog without confirming. */
    (e: 'cancel'): void;
    /** The `confirmAction` failed; the switch kept its value. */
    (e: 'error', error: unknown): void;
  }>();

  const id = useId();
  const isOpen = ref(false);
  const isPending = ref(false);

  const next = computed(() => !model.value);
  const dialog = computed(() => {
    const given = next.value ? props.confirmOn : props.confirmOff;
    return {
      title: next.value ? 'Turn this on?' : 'Turn this off?',
      description: 'Please confirm this change.',
      confirmLabel: 'Confirm',
      cancelLabel: 'Cancel',
      ...given,
    };
  });

  // The switch never changes by itself: a click asks, and only a confirmed action changes it.
  const ask = () => {
    if (!props.disabled && !isPending.value) isOpen.value = true;
  };

  const confirm = async () => {
    const target = next.value;
    isPending.value = true;
    try {
      await props.confirmAction?.(target);
      model.value = target;
      emit('confirm', target);
    } catch (error) {
      emit('error', error);
    } finally {
      isPending.value = false;
      isOpen.value = false;
    }
  };
</script>

<template>
  <div
    :class="
      cn(
        'flex items-center',
        size === 'small' ? 'gap-2' : size === 'large' ? 'gap-3' : 'gap-2.5',
        $attrs.class as string
      )
    "
  >
    <Switch
      :id="id"
      :model-value="model"
      :disabled="disabled"
      :size="size"
      :data-test-id="testId"
      @update:model-value="ask"
    />
    <label
      v-if="label"
      :for="id"
      :class="
        cn('text-text-default cursor-pointer select-none', {
          'text-xs': size === 'small',
          'text-sm': size === 'default',
          'text-base': size === 'large',
          'text-text-disabled cursor-default': disabled,
        })
      "
    >
      {{ label }}
    </label>

    <ConfirmDialog
      v-model:open="isOpen"
      :test-id="`${testId}-dialog`"
      :icon="dialog.icon"
      :title="dialog.title"
      :description="dialog.description"
      :confirm-label="dialog.confirmLabel"
      :cancel-label="dialog.cancelLabel"
      :confirm-variant="dialog.confirmVariant"
      :loading="isPending"
      :auto-close="false"
      @confirm="confirm"
      @cancel="emit('cancel')"
    />
  </div>
</template>
