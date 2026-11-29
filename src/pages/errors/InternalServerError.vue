<script setup lang="ts">
  import { ErrorPlaceholder } from '@/components';
  import { TEST_IDS } from '@/constants/testIds';
  import { useRouter } from 'vue-router';
  import { paths } from '@/router/paths';

  const router = useRouter();
  const goHome = () => router.push({ name: paths.dashboard.root });
</script>

<template>
  <ErrorPlaceholder
    full-page
    :test-id="TEST_IDS.errorPage.action"
    icon="hugeicons--work-alert"
    title="Oops! Something went wrong on our end."
    description="Server issues are often temporary. Try accessing the Packages module again in a few minutes."
    button-label="Back to home"
    :button-action="goHome"
  />
</template>
