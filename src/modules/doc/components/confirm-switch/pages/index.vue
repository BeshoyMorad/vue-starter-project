<script setup lang="ts">
  import { ref } from 'vue';
  import { ConfirmSwitch } from '@/components';
  import Card from '@/components/card/ExampleCard.vue';
  import {
    CONFIRM_SWITCH_ASYNC_CODE,
    CONFIRM_SWITCH_BASIC_CODE,
    CONFIRM_SWITCH_DOC,
    CONFIRM_SWITCH_IMPORT_CODE,
    CONFIRM_SWITCH_TEXT_CODE,
  } from '../constants/constants';

  const enabled = ref(false);
  const active = ref(true);
  const published = ref(false);
  const message = ref('');

  // Pretends to call a server: it refuses to deactivate, so both outcomes can be seen.
  const save = (next: boolean) =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => (next ? resolve() : reject(new Error('The server refused'))), 800)
    );
</script>

<template>
  <div class="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
    <section class="space-y-2">
      <h1 class="text-text-primary heading-font text-3xl font-bold tracking-tight">
        {{ CONFIRM_SWITCH_DOC.title }}
      </h1>
      <p class="text-text-secondary text-sm leading-6">{{ CONFIRM_SWITCH_DOC.description }}</p>
    </section>

    <Card
      :title="CONFIRM_SWITCH_DOC.import.title"
      :description="CONFIRM_SWITCH_DOC.import.description"
      :code="CONFIRM_SWITCH_IMPORT_CODE"
      :show-preview="false"
    />

    <section class="space-y-4">
      <div>
        <h2 class="text-text-primary text-xl font-semibold">
          {{ CONFIRM_SWITCH_DOC.examples.title }}
        </h2>
        <p class="text-text-secondary mt-1 text-sm">
          {{ CONFIRM_SWITCH_DOC.examples.description }}
        </p>
      </div>

      <div class="space-y-5">
        <Card
          :title="CONFIRM_SWITCH_DOC.basic.title"
          :description="CONFIRM_SWITCH_DOC.basic.description"
          :how-to-use="CONFIRM_SWITCH_DOC.basic.howToUse"
          :code="CONFIRM_SWITCH_BASIC_CODE"
        >
          <template #preview>
            <ConfirmSwitch
              v-model="enabled"
              label="Notifications"
              test-id="doc-confirm-switch-basic"
            />
          </template>
        </Card>

        <Card
          :title="CONFIRM_SWITCH_DOC.async.title"
          :description="CONFIRM_SWITCH_DOC.async.description"
          :how-to-use="CONFIRM_SWITCH_DOC.async.howToUse"
          :code="CONFIRM_SWITCH_ASYNC_CODE"
        >
          <template #preview>
            <div class="space-y-2">
              <ConfirmSwitch
                v-model="active"
                label="Account active (turning it off fails)"
                test-id="doc-confirm-switch-async"
                :confirm-action="save"
                @confirm="(next) => (message = `Saved: ${next}`)"
                @error="(error) => (message = String((error as Error).message))"
              />
              <p class="text-text-secondary text-sm">{{ message || '—' }}</p>
            </div>
          </template>
        </Card>

        <Card
          :title="CONFIRM_SWITCH_DOC.text.title"
          :description="CONFIRM_SWITCH_DOC.text.description"
          :how-to-use="CONFIRM_SWITCH_DOC.text.howToUse"
          :code="CONFIRM_SWITCH_TEXT_CODE"
        >
          <template #preview>
            <ConfirmSwitch
              v-model="published"
              label="Published"
              test-id="doc-confirm-switch-text"
              :confirm-on="{
                title: 'Publish this page?',
                description: 'Visitors will see it.',
                confirmLabel: 'Publish',
              }"
              :confirm-off="{
                title: 'Unpublish this page?',
                description: 'It will disappear from the site.',
                confirmLabel: 'Unpublish',
                confirmVariant: 'danger',
              }"
            />
          </template>
        </Card>
      </div>
    </section>
  </div>
</template>
