<script setup lang="ts">
  import { ErrorPlaceholder } from '@/components';
  import { TEST_IDS } from '@/constants/testIds';
  import { tryAgain } from '@/router/offline';
</script>

<template>
  <ErrorPlaceholder
    full-page
    :test-id="TEST_IDS.errorPage.action"
    icon="hugeicons--wifi-disconnected-01"
    title="Oops! It seems like your internet connection is slow or not working at all."
    description="Please check your connection or try again."
    button-label="Try Again"
    :button-action="tryAgain"
  />
</template>
