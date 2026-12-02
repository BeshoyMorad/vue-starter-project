<script setup lang="ts">
  import { useDarkTheme, useNetwork } from '@/composables';
  import { ErrorBoundary, Toaster } from '@/components';
  import { handleOffline, handleOnline } from '@/router/offline';
  import serverErrorImage from '@/assets/images/internalServerError.png';

  useDarkTheme();

  const { initListeners } = useNetwork({
    onOffline: () => handleOffline(),
    onOnline: handleOnline,
  });
  initListeners();
</script>

<template>
  <ErrorBoundary :image="serverErrorImage">
    <RouterView />
  </ErrorBoundary>

  <Toaster />
</template>
