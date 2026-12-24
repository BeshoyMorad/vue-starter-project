<script setup lang="ts">
  import {
    allowedTypesLabel,
    intakeFiles,
    useDropzone,
    useObjectUrls,
    DropOverlay,
  } from '@/components/form/shared';
  import type { MediaValue } from '@/types/media';
  import { ref, computed, watch } from 'vue';
  import { createMediaValue } from '@/utils/media';
  import { error } from '@/utils/toast';
  import { DEFAULT_ALLOWED_IMAGE_TYPES, isImageMimeType } from '@/components/form/shared/fileTypes';
  import ImageCropperDialog from './ImageCropperDialog.vue';
  import ImageUploadBlock from './ImageUploadBlock.vue';
  import ImageUploadHorizontal from './ImageUploadHorizontal.vue';
  import { fillLabel, mergeLabels } from '@/utils/labels';
  import { defaultImageUploadLabels } from './labels';
  import type { BaseImageUploadProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<BaseImageUploadProps>(), {
    modelValue: null,
    disabled: false,
    placeholder: 'Upload image',
    sizePreset: 'default',
    ariaInvalid: false,
    allowedTypes: undefined,
    crop: false,
    cropAspectRatio: undefined,
    maxSizeMb: 10,
    labels: undefined,
  });
  const text = computed(() => mergeLabels(defaultImageUploadLabels, props.labels));

  const emits = defineEmits<{
    (e: 'update:modelValue', value: MediaValue | null): void;
  }>();

  // Cropper State
  const cropperVisible = ref(false);
  const selectedImage = ref<string | null>(null);
  const selectedFileMeta = ref<{ name: string; type: string } | null>(null);

  // DOM References
  const fileInputRef = ref<HTMLInputElement | null>(null);

  // Internal Media State
  const localMedia = ref<MediaValue>(createMediaValue(null));
  const objectUrls = useObjectUrls();

  // Sync props.modelValue to localMedia
  watch(
    () => props.modelValue,
    (newVal) => {
      localMedia.value = newVal ? objectUrls.adopt(newVal) : createMediaValue(null);
    },
    { immediate: true, deep: true }
  );

  // Computed Properties
  const previewUrl = computed(() => {
    if (localMedia.value.tempUrl) return localMedia.value.tempUrl;
    if (localMedia.value.initialUrl && !localMedia.value.wasRemoved) {
      return localMedia.value.initialUrl;
    }
    return null;
  });

  const hasMedia = computed(() =>
    Boolean(localMedia.value.file || (localMedia.value.initialUrl && !localMedia.value.wasRemoved))
  );

  const displayHint = computed(() => {
    const types = props.allowedTypes || DEFAULT_ALLOWED_IMAGE_TYPES;
    const hint = allowedTypesLabel(types, text.value);
    return types.length > 1
      ? `${hint} ${fillLabel(text.value.maxSize, { max: props.maxSizeMb })}`
      : hint;
  });

  const acceptAttribute = computed(() =>
    (props.allowedTypes || DEFAULT_ALLOWED_IMAGE_TYPES).join(',')
  );

  const computedAspectRatio = computed(() => {
    if (props.cropAspectRatio !== undefined) {
      return props.cropAspectRatio;
    }
    if (props.sizePreset === 'avatar') {
      return 1;
    }
    if (props.sizePreset === 'logo') {
      return 64 / 24;
    }
    if (props.sizePreset === 'smallLogo') {
      return 2;
    }
    return undefined;
  });

  const sizeClasses = {
    avatar: 'size-24',
    logo: 'w-64 h-24',
    smallLogo: 'w-32 h-16',
    default: 'w-full h-40',
  } as const;

  const layoutProps = computed(() => ({
    previewUrl: previewUrl.value,
    hasMedia: hasMedia.value,
    disabled: props.disabled,
    invalid: props.ariaInvalid,
    displayHint: displayHint.value,
    testId: props.testId,
    labels: text.value,
  }));

  // Handlers
  const triggerFileInput = () => {
    if (props.disabled) return;
    fileInputRef.value?.click();
  };

  /** Revokes the previous temporary url, then stores and emits the media. */
  const commitMedia = (media: MediaValue) => {
    if (localMedia.value.tempUrl) {
      objectUrls.revoke(localMedia.value.tempUrl);
    }
    localMedia.value = media;
    emits('update:modelValue', media);
  };

  /** A new file re-uploads (`mediaId` reset) and marks any initial url for removal. */
  const commitFile = (file: File) =>
    commitMedia({
      file,
      tempUrl: objectUrls.create(file),
      fileName: file.name,
      mediaId: null,
      initialUrl: localMedia.value.initialUrl,
      isChanged: true,
      wasRemoved: true,
    });

  const processFile = (file: File) => {
    if (props.disabled) return;

    const { accepted, errors } = intakeFiles([file], {
      maxSizeMb: props.maxSizeMb,
      allowedTypes: props.allowedTypes || DEFAULT_ALLOWED_IMAGE_TYPES,
      messages: text.value,
    });
    if (!accepted.length) {
      errors.forEach((message) => error(message));
      return;
    }

    if (props.crop && isImageMimeType(file.type)) {
      selectedFileMeta.value = { name: file.name, type: file.type };
      const reader = new FileReader();
      reader.onload = (e) => {
        selectedImage.value = e.target?.result as string;
        cropperVisible.value = true;
      };
      reader.readAsDataURL(file);
      return;
    }

    commitFile(file);
  };

  const handleFileSelection = (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    processFile(file);

    // Reset input value so change event fires again if selecting the same file
    target.value = '';
  };

  const dropzone = useDropzone({
    disabled: () => props.disabled,
    allowedTypes: () => props.allowedTypes || DEFAULT_ALLOWED_IMAGE_TYPES,
    maxPerDrop: 1,
    onDrop: ([file]) => file && processFile(file),
  });
  const { isDragging, state: dropState } = dropzone;

  const handleCrop = (blob: Blob) => {
    if (!selectedFileMeta.value) return;

    const file = new File([blob], selectedFileMeta.value.name, {
      type: selectedFileMeta.value.type,
    });

    commitFile(file);

    selectedImage.value = null;
    selectedFileMeta.value = null;
  };

  const handleCropCancel = () => {
    selectedImage.value = null;
    selectedFileMeta.value = null;
  };

  const clearMedia = (event: Event) => {
    event.stopPropagation();
    if (props.disabled) return;

    commitMedia({
      file: null,
      tempUrl: '',
      mediaId: null,
      initialUrl: localMedia.value.initialUrl,
      isChanged: true,
      wasRemoved: true,
    });
  };
</script>

<template>
  <div
    class="relative w-fit"
    :data-test-id="testId"
    :data-drop-state="dropState"
    v-bind="{ ...$attrs, ...dropzone.bindings }"
  >
    <DropOverlay
      :state="dropState"
      :drop-here="text.dropHere"
      :drop-rejected="text.dropRejected"
      :compact="props.sizePreset === 'avatar' || props.sizePreset === 'smallLogo'"
      :rounded-class="props.sizePreset === 'avatar' ? 'rounded-full' : 'rounded-lg'"
    />
    <!-- Hidden input -->
    <input
      ref="fileInputRef"
      type="file"
      :accept="acceptAttribute"
      class="hidden"
      :disabled="disabled"
      @change="handleFileSelection"
    />

    <slot
      :preview-url="previewUrl"
      :has-media="hasMedia"
      :display-hint="displayHint"
      :disabled="disabled"
      :local-media="localMedia"
      :is-dragging="isDragging"
      :trigger-file-input="triggerFileInput"
      :process-file="processFile"
      :drop-state="dropState"
      :clear-media="clearMedia"
    >
      <ImageUploadHorizontal
        v-if="props.sizePreset === 'default'"
        v-bind="layoutProps"
        @trigger="triggerFileInput"
        @clear="clearMedia"
      />

      <ImageUploadBlock
        v-else
        v-bind="layoutProps"
        :placeholder="placeholder"
        :size-preset="props.sizePreset"
        :size-class="sizeClasses[props.sizePreset]"
        @trigger="triggerFileInput"
        @clear="clearMedia"
      />
    </slot>

    <ImageCropperDialog
      v-model:visible="cropperVisible"
      :image="selectedImage"
      :aspect-ratio="computedAspectRatio"
      :mime-type="selectedFileMeta?.type || undefined"
      :header="text.cropTitle"
      :cancel-label="text.cropCancel"
      :apply-label="text.cropApply"
      @crop="handleCrop"
      @cancel="handleCropCancel"
    />
  </div>
</template>
