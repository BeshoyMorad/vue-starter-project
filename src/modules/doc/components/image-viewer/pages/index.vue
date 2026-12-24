<script setup lang="ts">
  import { ref } from 'vue';
  import { Button, ImageViewer } from '@/components';
  import Card from '@/components/card/ExampleCard.vue';
  import {
    VIEWER_ACTIONS_CODE,
    VIEWER_DOC,
    VIEWER_GALLERY_CODE,
    VIEWER_IMPORT_CODE,
    VIEWER_LABELS_CODE,
    VIEWER_SINGLE_CODE,
    VIEWER_TRIGGER_CODE,
  } from '../constants/constants';

  const photo = (id: number, width = 1200, height = 800) =>
    `https://picsum.photos/id/${id}/${width}/${height}`;
  const images = [
    {
      src: photo(1015),
      thumbnail: photo(1015, 160, 160),
      alt: 'River valley',
      caption: 'River valley',
      name: 'river.jpg',
    },
    {
      src: photo(1018, 800, 1200),
      thumbnail: photo(1018, 160, 160),
      alt: 'Mountains',
      caption: 'Mountains (portrait)',
    },
    {
      src: photo(1043),
      thumbnail: photo(1043, 160, 160),
      alt: 'Forest road',
      caption: 'Forest road',
    },
  ];

  const single = ref(false);
  const gallery = ref(false);
  const index = ref(0);
  const custom = ref(false);
  const shared = ref('');
</script>

<template>
  <div class="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
    <section class="space-y-2">
      <h1 class="text-text-primary heading-font text-3xl font-bold tracking-tight">
        {{ VIEWER_DOC.title }}
      </h1>
      <p class="text-text-secondary text-sm leading-6">{{ VIEWER_DOC.description }}</p>
    </section>

    <Card
      :title="VIEWER_DOC.import.title"
      :description="VIEWER_DOC.import.description"
      :code="VIEWER_IMPORT_CODE"
      :show-preview="false"
    />

    <section class="space-y-4">
      <div>
        <h2 class="text-text-primary text-xl font-semibold">{{ VIEWER_DOC.examples.title }}</h2>
        <p class="text-text-secondary mt-1 text-sm">{{ VIEWER_DOC.examples.description }}</p>
      </div>

      <div class="space-y-5">
        <Card
          :title="VIEWER_DOC.single.title"
          :description="VIEWER_DOC.single.description"
          :how-to-use="VIEWER_DOC.single.howToUse"
          :code="VIEWER_SINGLE_CODE"
        >
          <template #preview>
            <Button test-id="doc-viewer-single-open" @click="single = true">Open one image</Button>
            <ImageViewer
              v-model:open="single"
              :images="images[0]!.src"
              test-id="doc-viewer-single"
            />
          </template>
        </Card>

        <Card
          :title="VIEWER_DOC.gallery.title"
          :description="VIEWER_DOC.gallery.description"
          :how-to-use="VIEWER_DOC.gallery.howToUse"
          :code="VIEWER_GALLERY_CODE"
        >
          <template #preview>
            <Button test-id="doc-viewer-gallery-open" @click="gallery = true">Open gallery</Button>
            <ImageViewer
              v-model:open="gallery"
              v-model:index="index"
              :images="images"
              loop
              test-id="doc-viewer-gallery"
            />
          </template>
        </Card>

        <Card
          :title="VIEWER_DOC.trigger.title"
          :description="VIEWER_DOC.trigger.description"
          :how-to-use="VIEWER_DOC.trigger.howToUse"
          :code="VIEWER_TRIGGER_CODE"
        >
          <template #preview>
            <ImageViewer :images="images" test-id="doc-viewer-trigger">
              <template #trigger>
                <button type="button" class="overflow-hidden rounded-lg">
                  <img
                    :src="images[0]!.thumbnail"
                    alt="River valley"
                    class="size-24 object-cover"
                  />
                </button>
              </template>
            </ImageViewer>
          </template>
        </Card>

        <Card
          :title="VIEWER_DOC.actions.title"
          :description="VIEWER_DOC.actions.description"
          :how-to-use="VIEWER_DOC.actions.howToUse"
          :code="VIEWER_ACTIONS_CODE"
        >
          <template #preview>
            <div class="flex items-center gap-3">
              <Button test-id="doc-viewer-actions-open" @click="custom = true"
                >Open with actions</Button
              >
              <span class="text-text-secondary text-sm">{{ shared }}</span>
            </div>
            <ImageViewer
              v-model:open="custom"
              :images="images"
              :actions="['zoom', 'rotate', 'download']"
              test-id="doc-viewer-actions"
            >
              <template #actions="{ image }">
                <Button
                  kind="ghost"
                  size="icon"
                  aria-label="Mark"
                  test-id="doc-viewer-mark"
                  class="text-white hover:bg-white/15 hover:text-white"
                  @click="shared = `Marked: ${image?.alt}`"
                >
                  ★
                </Button>
              </template>
            </ImageViewer>
          </template>
        </Card>

        <Card
          :title="VIEWER_DOC.labels.title"
          :description="VIEWER_DOC.labels.description"
          :how-to-use="VIEWER_DOC.labels.howToUse"
          :code="VIEWER_LABELS_CODE"
          :show-preview="false"
        />
      </div>
    </section>
  </div>
</template>
