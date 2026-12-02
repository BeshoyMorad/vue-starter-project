<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useDarkTheme } from '@/composables/useDarkTheme';
  import { DARK_PLACEHOLDER, LIGHT_PLACEHOLDER } from './placeholder';

  const props = withDefaults(
    defineProps<{
      src?: string;
      alt?: string;
      /** Shown when `src` is empty or fails to load. Without it a built-in light or dark picture is used. */
      fallback?: string;
    }>(),
    {
      src: undefined,
      alt: '',
      fallback: undefined,
    }
  );

  const { isDark } = useDarkTheme();

  const resolvedFallback = computed(
    () => props.fallback ?? (isDark.value ? DARK_PLACEHOLDER : LIGHT_PLACEHOLDER)
  );

  const isUsingFallback = ref(!props.src);
  const currentSrc = ref(props.src || resolvedFallback.value);

  watch(
    () => props.src,
    (newSrc) => {
      if (newSrc) {
        currentSrc.value = newSrc;
        isUsingFallback.value = false;
      } else {
        currentSrc.value = resolvedFallback.value;
        isUsingFallback.value = true;
      }
    }
  );

  watch(resolvedFallback, () => {
    if (isUsingFallback.value) {
      currentSrc.value = resolvedFallback.value;
    }
  });

  function handleError() {
    if (isUsingFallback.value) return;
    currentSrc.value = resolvedFallback.value;
    isUsingFallback.value = true;
  }
</script>

<template>
  <img :src="currentSrc" :alt="alt" @error="handleError" />
</template>
