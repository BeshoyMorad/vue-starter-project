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
    icon="hugeicons--unavailable"
    title="Access Denied!"
    description="We're sorry, but you don't have permission to access this page."
    button-label="Back to home"
    :button-action="goHome"
  />
</template>
