<script setup lang="ts">
  import { ref } from 'vue';
  import Icon from '@/components/icon/Icon.vue';
  import { copyToClipboard } from '@/utils/clipboard';

  const props = withDefaults(
    defineProps<{
      /** The text that will be copied to clipboard and displayed. */
      text: string;
      /** Extra classes applied to the root button element. */
      class?: string;
    }>(),
    { class: '' }
  );

  const isCopied = ref(false);

  async function copy() {
    // The tick shows only when the copy really worked.
    if (!(await copyToClipboard(props.text))) return;

    isCopied.value = true;
    setTimeout(() => {
      isCopied.value = false;
    }, 1500);
  }
</script>

<template>
  <button
    type="button"
    :class="[
      'text-text-default hover:text-text-primary group flex items-center gap-1.5 text-sm transition-colors',
      props.class,
    ]"
    @click="copy"
  >
    <span>{{ text }}</span>

    <Icon
      :icon="isCopied ? 'hugeicons--tick-01' : 'hugeicons--copy-01'"
      :class="
        isCopied
          ? 'text-text-success text-xs'
          : 'text-text-caption group-hover:text-text-primary text-xs transition-colors'
      "
    />
  </button>
</template>
