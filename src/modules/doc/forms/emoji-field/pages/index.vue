<script setup lang="ts">
  import { ref } from 'vue';
  import { EmojiPickerPanel, Field } from '@/components';
  import Card from '@/components/card/ExampleCard.vue';
  import {
    EMOJI_BASIC_CODE,
    EMOJI_DOC,
    EMOJI_FORM_CODE,
    EMOJI_IMPORT_CODE,
    EMOJI_LOCALE_CODE,
    EMOJI_OPTIONS_CODE,
    EMOJI_PANEL_CODE,
    EMOJI_SELECT_CODE,
  } from '../constants/constants';

  const basic = ref('😀');
  const detailed = ref('');
  const detail = ref('');
  const french = ref('');
  const options = ref('');
  const panel = ref('');
</script>

<template>
  <div class="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
    <section class="space-y-2">
      <h1 class="text-text-primary heading-font text-3xl font-bold tracking-tight">
        {{ EMOJI_DOC.title }}
      </h1>
      <p class="text-text-secondary text-sm leading-6">{{ EMOJI_DOC.description }}</p>
    </section>

    <Card
      :title="EMOJI_DOC.import.title"
      :description="EMOJI_DOC.import.description"
      :code="EMOJI_IMPORT_CODE"
      :show-preview="false"
    />

    <section class="space-y-4">
      <div>
        <h2 class="text-text-primary text-xl font-semibold">{{ EMOJI_DOC.examples.title }}</h2>
        <p class="text-text-secondary mt-1 text-sm">{{ EMOJI_DOC.examples.description }}</p>
      </div>

      <div class="space-y-5">
        <Card
          :title="EMOJI_DOC.basic.title"
          :description="EMOJI_DOC.basic.description"
          :how-to-use="EMOJI_DOC.basic.howToUse"
          :code="EMOJI_BASIC_CODE"
        >
          <template #preview>
            <div class="w-full max-w-xs">
              <Field.EmojiPicker v-model="basic" label="Mood" test-id="doc-emoji-basic" />
            </div>
          </template>
        </Card>

        <Card
          :title="EMOJI_DOC.select.title"
          :description="EMOJI_DOC.select.description"
          :how-to-use="EMOJI_DOC.select.howToUse"
          :code="EMOJI_SELECT_CODE"
        >
          <template #preview>
            <div class="w-full max-w-xs space-y-3">
              <Field.EmojiPicker
                v-model="detailed"
                clearable
                label="Mood"
                test-id="doc-emoji-select"
                @select="({ emoji, label, hexcode }) => (detail = `${emoji} ${label} (${hexcode})`)"
              />
              <p class="text-text-secondary text-sm">{{ detail || '—' }}</p>
            </div>
          </template>
        </Card>

        <Card
          :title="EMOJI_DOC.locale.title"
          :description="EMOJI_DOC.locale.description"
          :how-to-use="EMOJI_DOC.locale.howToUse"
          :code="EMOJI_LOCALE_CODE"
        >
          <template #preview>
            <div class="w-full max-w-xs">
              <Field.EmojiPicker
                v-model="french"
                locale="fr"
                label="Humeur"
                test-id="doc-emoji-fr"
              />
            </div>
          </template>
        </Card>

        <Card
          :title="EMOJI_DOC.options.title"
          :description="EMOJI_DOC.options.description"
          :how-to-use="EMOJI_DOC.options.howToUse"
          :code="EMOJI_OPTIONS_CODE"
        >
          <template #preview>
            <div class="w-full max-w-xs">
              <Field.EmojiPicker
                v-model="options"
                :recent="false"
                hide-skin-tones
                :exclude="['💩']"
                :columns="6"
                label="Reaction"
                test-id="doc-emoji-options"
              />
            </div>
          </template>
        </Card>

        <Card
          :title="EMOJI_DOC.panel.title"
          :description="EMOJI_DOC.panel.description"
          :how-to-use="EMOJI_DOC.panel.howToUse"
          :code="EMOJI_PANEL_CODE"
        >
          <template #preview>
            <div class="flex flex-col items-start gap-3">
              <EmojiPickerPanel
                :model-value="panel"
                :recent="false"
                test-id="doc-emoji-panel"
                class="rounded-lg border"
                @select="({ emoji }) => (panel = emoji)"
              />
              <p class="text-text-secondary text-sm">Chosen: {{ panel || '—' }}</p>
            </div>
          </template>
        </Card>

        <Card
          :title="EMOJI_DOC.form.title"
          :description="EMOJI_DOC.form.description"
          :how-to-use="EMOJI_DOC.form.howToUse"
          :code="EMOJI_FORM_CODE"
          :show-preview="false"
        />
      </div>
    </section>
  </div>
</template>
