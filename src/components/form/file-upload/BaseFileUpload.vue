<script setup lang="ts">
  import { allowedTypesLabel, validateFile, useObjectUrls } from '@/components/form/shared';
  import type { MediaValue } from '@/types/media';
  import { ref, computed, watch } from 'vue';
  import { Button } from '@/components';
  import { error } from '@/utils/toast';
  import { DEFAULT_ALLOWED_FILE_TYPES, isImageMimeType } from '@/components/form/shared/fileTypes';
  import { createMediaValueList } from '@/utils/media';
  import { fillLabel, mergeLabels } from '@/utils/labels';
  import { defaultFileUploadLabels } from './labels';
  import FileUploadItem from './FileUploadItem.vue';
  import type { BaseFileUploadProps } from './types';

  defineOptions({
    inheritAttrs: false,
  });

  const props = withDefaults(defineProps<BaseFileUploadProps>(), {
    modelValue: () => [],
    disabled: false,
    placeholder: 'No files uploaded yet',
    buttonLabel: 'Upload files',
    ariaInvalid: false,
    allowedTypes: undefined,
    maxFiles: undefined,
    maxSizeMb: 10,
    hasDisplayHint: true,
    hasPlaceholder: true,
    labels: undefined,
  });
  const text = computed(() => mergeLabels(defaultFileUploadLabels, props.labels));

  const emits = defineEmits<{
    (e: 'update:modelValue', value: MediaValue[]): void;
  }>();

  // DOM References
  const fileInputRef = ref<HTMLInputElement | null>(null);
  const isDragging = ref(false);

  // Internal Media State - full list including "wasRemoved" placeholders that still
  // need to be reported to the API as removed (mirrors single BaseImageUpload behavior)
  const localFiles = ref<MediaValue[]>(createMediaValueList([]));
  const objectUrls = useObjectUrls();

  // Sync props.modelValue to localFiles
  watch(
    () => props.modelValue,
    (newVal) => {
      localFiles.value = newVal ? newVal.map(objectUrls.adopt) : createMediaValueList([]);
    },
    { immediate: true, deep: true }
  );

  // Computed Properties
  const visibleFiles = computed(() =>
    localFiles.value
      .map((mediaVal, index) => ({ mediaVal, index }))
      .filter(({ mediaVal }) => !mediaVal.wasRemoved)
  );

  const displayHint = computed(() => {
    const hint = allowedTypesLabel(props.allowedTypes || DEFAULT_ALLOWED_FILE_TYPES, text.value);
    return hint && `${hint} ${fillLabel(text.value.maxSizePerFile, { max: props.maxSizeMb })}`;
  });

  const acceptAttribute = computed(() =>
    (props.allowedTypes || DEFAULT_ALLOWED_FILE_TYPES).join(',')
  );

  const isAtMax = computed(() =>
    props.maxFiles ? visibleFiles.value.length >= props.maxFiles : false
  );

  // Helpers
  const validate = (file: File) =>
    validateFile(file, {
      maxSizeMb: props.maxSizeMb,
      allowedTypes: props.allowedTypes || DEFAULT_ALLOWED_FILE_TYPES,
      messages: text.value,
    });

  // Handlers
  const triggerFileInput = () => {
    if (props.disabled || isAtMax.value) return;
    fileInputRef.value?.click();
  };

  const processFiles = (selectedFiles: File[]) => {
    if (props.disabled || !selectedFiles.length) return;

    const remainingSlots = props.maxFiles
      ? props.maxFiles - visibleFiles.value.length
      : selectedFiles.length;

    if (remainingSlots <= 0) {
      error(fillLabel(text.value.maxFiles, { max: props.maxFiles ?? 0 }));
      return;
    }

    const filesToProcess = selectedFiles.slice(0, remainingSlots);
    if (selectedFiles.length > filesToProcess.length) {
      error(fillLabel(text.value.remainingSlots, { count: remainingSlots }));
    }

    const newItems: MediaValue[] = [];
    for (const file of filesToProcess) {
      const validationError = validate(file);
      if (validationError) {
        error(validationError);
        continue;
      }

      newItems.push({
        file,
        tempUrl: isImageMimeType(file.type) ? objectUrls.create(file) : '',
        mediaId: null,
        initialUrl: null,
        isChanged: true,
        wasRemoved: false,
        fileName: file.name,
      });
    }

    if (newItems.length) {
      localFiles.value = [...localFiles.value, ...newItems];
      emits('update:modelValue', localFiles.value);
    }
  };

  const handleFileSelection = (event: Event) => {
    const target = event.target as HTMLInputElement;
    const selectedFiles = Array.from(target.files || []);
    if (!selectedFiles.length) return;

    processFiles(selectedFiles);

    // Reset input value so change event fires again if selecting the same file
    target.value = '';
  };

  const handleDrop = (event: DragEvent) => {
    isDragging.value = false;
    if (props.disabled) return;
    const files = Array.from(event.dataTransfer?.files || []);
    if (files.length) {
      processFiles(files);
    }
  };

  const handleDragOver = (event: DragEvent) => {
    if (props.disabled) return;
    event.preventDefault();
    isDragging.value = true;
  };

  const handleDragLeave = () => {
    isDragging.value = false;
  };

  const removeFile = (index: number) => {
    if (props.disabled) return;
    const item = localFiles.value[index];
    if (!item) return;

    if (item.tempUrl) {
      objectUrls.revoke(item.tempUrl);
    }

    const updated = [...localFiles.value];

    if (item.initialUrl) {
      // Existing server file - keep a removed placeholder so it's reported in mediaUrlsToRemove
      updated[index] = {
        ...item,
        file: null,
        tempUrl: '',
        mediaId: null,
        isChanged: true,
        wasRemoved: true,
      };
    } else {
      // Newly added, never persisted - just drop it
      updated.splice(index, 1);
    }

    localFiles.value = updated;
    emits('update:modelValue', localFiles.value);
  };
</script>

<template>
  <div
    v-bind="$attrs"
    class="w-full"
    :data-test-id="testId"
    @dragover="handleDragOver"
    @dragleave="handleDragLeave"
    @drop.prevent="handleDrop"
  >
    <!-- Hidden input -->
    <input
      ref="fileInputRef"
      type="file"
      multiple
      :accept="acceptAttribute"
      class="hidden"
      :disabled="disabled || isAtMax"
      @change="handleFileSelection"
    />

    <slot
      :files="visibleFiles"
      :disabled="disabled"
      :is-at-max="isAtMax"
      :is-dragging="isDragging"
      :display-hint="displayHint"
      :trigger-file-input="triggerFileInput"
      :process-files="processFiles"
      :handle-drop="handleDrop"
      :remove-file="removeFile"
    >
      <div class="flex flex-col items-start gap-3">
        <Button
          type="button"
          variant="ghost"
          :disabled="disabled || isAtMax"
          icon="hugeicons--upload-01"
          icon-size="sm"
          size="sm"
          :test-id="`${testId}-upload-btn`"
          class="cursor-pointer font-semibold"
          @click="triggerFileInput"
        >
          {{ buttonLabel }}
        </Button>

        <span v-if="hasDisplayHint && displayHint" class="text-foreground-caption text-xs">
          {{ displayHint }}
        </span>

        <!-- TODO: MOVE THIS TO CUSTOM ATTACHMENTS -->
        <!-- File rows -->
        <div v-if="visibleFiles.length" class="flex w-full items-center gap-2">
          <FileUploadItem
            v-for="{ mediaVal, index } in visibleFiles"
            :key="`${index}-${mediaVal.fileName || mediaVal.initialUrl}`"
            :media-val="mediaVal"
            :index="index"
            :test-id="testId"
            :disabled="disabled"
            :invalid="props.ariaInvalid"
            :labels="text"
            @remove="removeFile"
          />
        </div>

        <span v-else-if="hasPlaceholder" class="text-foreground-caption text-xs">
          {{ placeholder }}
        </span>
      </div>
    </slot>
  </div>
</template>
