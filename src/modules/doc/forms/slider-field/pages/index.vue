<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components';
  import Card from '@/components/card/ExampleCard.vue';
  import {
    SLIDER_BASIC_CODE,
    SLIDER_COMMIT_CODE,
    SLIDER_DOC,
    SLIDER_FORMAT_CODE,
    SLIDER_FORM_CODE,
    SLIDER_IMPORT_CODE,
    SLIDER_MARKS_CODE,
    SLIDER_RANGE_CODE,
    SLIDER_SIZES_CODE,
    SLIDER_STATES_CODE,
    SLIDER_VERTICAL_CODE,
  } from '../constants/constants';

  const volume = ref(40);
  const price = ref([100, 300]);
  const quality = ref(3);
  const level = ref(50);
  const discount = ref(15);
  const vertical = ref(60);
  const committed = ref<number | number[] | null>(null);
  const brightness = ref(70);
  const formatPrice = (value: number) => `$${value}`;
  const formatPercent = (value: number) => `${value}%`;
  const levelMarks = [
    { value: 0, label: 'Low' },
    { value: 50, label: 'Medium' },
    { value: 100, label: 'High' },
  ];
</script>

<template>
  <div class="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
    <section class="space-y-2">
      <h1 class="text-text-primary heading-font text-3xl font-bold tracking-tight">
        {{ SLIDER_DOC.title }}
      </h1>
      <p class="text-text-secondary text-sm leading-6">{{ SLIDER_DOC.description }}</p>
    </section>

    <Card
      :title="SLIDER_DOC.import.title"
      :description="SLIDER_DOC.import.description"
      :code="SLIDER_IMPORT_CODE"
      :show-preview="false"
    />

    <section class="space-y-4">
      <div>
        <h2 class="text-text-primary text-xl font-semibold">{{ SLIDER_DOC.examples.title }}</h2>
        <p class="text-text-secondary mt-1 text-sm">{{ SLIDER_DOC.examples.description }}</p>
      </div>

      <div class="space-y-5">
        <Card
          :title="SLIDER_DOC.basic.title"
          :description="SLIDER_DOC.basic.description"
          :how-to-use="SLIDER_DOC.basic.howToUse"
          :code="SLIDER_BASIC_CODE"
        >
          <template #preview>
            <Field.Slider v-model="volume" label="Volume" show-value test-id="doc-slider-basic" />
          </template>
        </Card>

        <Card
          :title="SLIDER_DOC.range.title"
          :description="SLIDER_DOC.range.description"
          :how-to-use="SLIDER_DOC.range.howToUse"
          :code="SLIDER_RANGE_CODE"
        >
          <template #preview>
            <Field.Slider
              v-model="price"
              range
              :min="0"
              :max="500"
              :step="10"
              :min-steps-between-thumbs="2"
              show-value
              :format-value="formatPrice"
              label="Price"
              test-id="doc-slider-range"
            />
          </template>
        </Card>

        <Card
          :title="SLIDER_DOC.marks.title"
          :description="SLIDER_DOC.marks.description"
          :how-to-use="SLIDER_DOC.marks.howToUse"
          :code="SLIDER_MARKS_CODE"
        >
          <template #preview>
            <div class="flex flex-col gap-8">
              <Field.Slider
                v-model="quality"
                :min="1"
                :max="5"
                :step="1"
                marks
                label="Quality"
                test-id="doc-slider-marks-steps"
              />
              <Field.Slider
                v-model="level"
                :marks="levelMarks"
                label="Level"
                test-id="doc-slider-marks-list"
              />
            </div>
          </template>
        </Card>

        <Card
          :title="SLIDER_DOC.format.title"
          :description="SLIDER_DOC.format.description"
          :how-to-use="SLIDER_DOC.format.howToUse"
          :code="SLIDER_FORMAT_CODE"
        >
          <template #preview>
            <Field.Slider
              v-model="discount"
              show-value
              :format-value="formatPercent"
              label="Discount"
              test-id="doc-slider-format"
            />
          </template>
        </Card>

        <Card
          :title="SLIDER_DOC.vertical.title"
          :description="SLIDER_DOC.vertical.description"
          :how-to-use="SLIDER_DOC.vertical.howToUse"
          :code="SLIDER_VERTICAL_CODE"
        >
          <template #preview>
            <div class="h-48">
              <Field.Slider
                v-model="vertical"
                orientation="vertical"
                label="Level"
                test-id="doc-slider-vertical"
              />
            </div>
          </template>
        </Card>

        <Card
          :title="SLIDER_DOC.sizes.title"
          :description="SLIDER_DOC.sizes.description"
          :how-to-use="SLIDER_DOC.sizes.howToUse"
          :code="SLIDER_SIZES_CODE"
        >
          <template #preview>
            <div class="flex flex-col gap-6">
              <Field.Slider size="small" label="Small" test-id="doc-slider-small" />
              <Field.Slider label="Default" test-id="doc-slider-default" />
              <Field.Slider size="large" label="Large" test-id="doc-slider-large" />
            </div>
          </template>
        </Card>

        <Card
          :title="SLIDER_DOC.states.title"
          :description="SLIDER_DOC.states.description"
          :how-to-use="SLIDER_DOC.states.howToUse"
          :code="SLIDER_STATES_CODE"
        >
          <template #preview>
            <div class="flex flex-col gap-6">
              <Field.Slider
                :model-value="40"
                disabled
                label="Disabled"
                test-id="doc-slider-disabled"
              />
              <Field.Slider
                :model-value="40"
                readonly
                label="Read only"
                test-id="doc-slider-readonly"
              />
            </div>
          </template>
        </Card>

        <Card
          :title="SLIDER_DOC.commit.title"
          :description="SLIDER_DOC.commit.description"
          :how-to-use="SLIDER_DOC.commit.howToUse"
          :code="SLIDER_COMMIT_CODE"
        >
          <template #preview>
            <div class="space-y-3">
              <Field.Slider
                v-model="brightness"
                label="Brightness"
                test-id="doc-slider-commit"
                @commit="(value) => (committed = value)"
              />
              <p class="text-text-secondary text-sm">Last saved: {{ committed ?? '—' }}</p>
            </div>
          </template>
        </Card>

        <Card
          :title="SLIDER_DOC.form.title"
          :description="SLIDER_DOC.form.description"
          :how-to-use="SLIDER_DOC.form.howToUse"
          :code="SLIDER_FORM_CODE"
          :show-preview="false"
        />
      </div>
    </section>
  </div>
</template>
