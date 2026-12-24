export const VIEWER_IMPORT_CODE = `import { ImageViewer } from '@/components';
`;

export const VIEWER_SINGLE_CODE = `<ImageViewer v-model:open="open" images="/photos/cover.jpg" />

<Button @click="open = true">Open</Button>`;

export const VIEWER_GALLERY_CODE = `<script setup lang="ts">
const open = ref(false);
const index = ref(0);
const images = [
  { src: '/photos/a.jpg', thumbnail: '/photos/a-small.jpg', alt: 'Harbour', caption: 'The harbour' },
  { src: '/photos/b.jpg', alt: 'Market', name: 'market.jpg' },
];
</script>

<template>
  <ImageViewer v-model:open="open" v-model:index="index" :images="images" loop />
</template>`;

export const VIEWER_TRIGGER_CODE = `<!-- The trigger slot opens the viewer; no open state to keep. -->
<ImageViewer :images="images">
  <template #trigger>
    <button type="button"><img :src="images[0].src" alt="Harbour" /></button>
  </template>
</ImageViewer>`;

export const VIEWER_ACTIONS_CODE = `<!-- Show only the buttons you need, and add your own. -->
<ImageViewer :images="images" :actions="['zoom', 'rotate', 'download']" v-model:open="open">
  <template #actions="{ image }">
    <Button kind="ghost" size="icon" aria-label="Share" @click="share(image)" />
  </template>
</ImageViewer>`;

export const VIEWER_LABELS_CODE = `<ImageViewer
  :images="images"
  :labels="{ zoomIn: t('viewer.zoomIn'), download: t('viewer.download'), counter: t('viewer.counter') }"
/>`;

export const VIEWER_DOC = {
  title: 'Image Viewer',
  description:
    'A full-screen viewer for one picture or a gallery. Zoom with the buttons, the wheel, a double click or a pinch; drag to pan; rotate, flip, view at actual size, go full screen, download and move through the list with the arrows, a swipe or the thumbnails.',
  import: {
    title: 'Import',
    description: 'The viewer is built on the dialog, so focus stays inside and Esc closes it.',
  },
  examples: {
    title: 'Examples',
    description: 'The keys + and - zoom, 0 fits, R rotates, the arrows move, Home and End jump.',
  },
  single: {
    title: 'One image',
    description: 'A url is enough. The list controls hide themselves.',
    howToUse: 'Bind v-model:open and pass images.',
  },
  gallery: {
    title: 'Gallery',
    description: 'A list of urls or objects with alt, thumbnail, name (for download) and caption.',
    howToUse: 'v-model:index follows the shown picture; loop goes round the ends.',
  },
  trigger: {
    title: 'Trigger slot',
    description: 'Wrap a thumbnail or a button; the viewer opens from it.',
    howToUse: 'Use the trigger slot.',
  },
  actions: {
    title: 'Actions',
    description: 'Choose the toolbar buttons and add your own.',
    howToUse:
      'actions: zoom, actualSize, rotate, flip, reset, fullscreen, download. Slot: actions.',
  },
  labels: {
    title: 'Translated text',
    description: 'Every text has an English default and can be replaced through labels.',
    howToUse: 'Pass labels with the keys you translate.',
  },
};
