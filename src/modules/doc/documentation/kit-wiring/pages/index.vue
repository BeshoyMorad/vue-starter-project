<script setup lang="ts">
  import Card from '@/components/card/ExampleCard.vue';

  import {
    KIT_DOM,
    KIT_STARTUP_CODE,
    KIT_INTERCEPTORS_CODE,
    KIT_ENV_CODE,
    KIT_LABELS_CODE,
    KIT_REGISTRY_CODE,
  } from '../constants/constants';
</script>

<template>
  <div class="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
    <section class="space-y-2">
      <h1 class="text-text-primary heading-font text-3xl font-bold tracking-tight">
        {{ KIT_DOM.title }}
      </h1>

      <p class="text-text-secondary max-w-3xl text-sm leading-6">
        {{ KIT_DOM.description }}
      </p>
    </section>

    <Card
      :title="KIT_DOM.startup.title"
      :description="KIT_DOM.startup.description"
      :how-to-use="KIT_DOM.startup.howToUse"
      header="src/main.ts"
      :show-preview="false"
      :code-arr="[
        { code: KIT_STARTUP_CODE, header: 'Registrations' },
        { code: KIT_INTERCEPTORS_CODE, header: 'Your own interceptors' },
      ]"
    />

    <Card
      :title="KIT_DOM.env.title"
      :description="KIT_DOM.env.description"
      :how-to-use="KIT_DOM.env.howToUse"
      header="src/config"
      :show-preview="false"
      :code="KIT_ENV_CODE"
    />

    <Card
      :title="KIT_DOM.labels.title"
      :description="KIT_DOM.labels.description"
      :how-to-use="KIT_DOM.labels.howToUse"
      header="Labels"
      :show-preview="false"
      :code="KIT_LABELS_CODE"
    />

    <Card
      :title="KIT_DOM.registry.title"
      :description="KIT_DOM.registry.description"
      :how-to-use="KIT_DOM.registry.howToUse"
      header="registry.json"
      :show-preview="false"
      :code="KIT_REGISTRY_CODE"
    />
  </div>
</template>
