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
    icon="hugeicons--alert-02"
    title="Oops! We can't find that page."
    description="The page you’re looking for doesn’t exist or has been removed. Please go back to the home page."
    button-label="Back to home"
    :button-action="goHome"
  />
</template>
