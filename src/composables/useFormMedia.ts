import { ref } from 'vue';
import { useUploadImage } from './useUploadImage';
import type { MediaPayload, MediaPayloadItem } from '@/types/media';
import {
  createMediaValue,
  createMediaValueList,
  isMediaValue,
  serializeMediaValues,
  walkMediaValues,
} from '@/utils/media';

export { createMediaValue, createMediaValueList, isMediaValue, serializeMediaValues };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SetFieldValue = (field: any, value: any) => void;

/**
 * The arguments after `values`: the upload context your app declared (`UploadContext`, see
 * `@/lib/upload`) and an optional `setFieldValue`. The context is required when it has required
 * fields and can be left out when it is empty or all optional.
 */
export type UploadFormMediaArgs<TContext = UploadContext> =
  Record<string, never> extends TContext
    ? [context?: TContext, setFieldValue?: SetFieldValue]
    : [context: TContext, setFieldValue?: SetFieldValue];

/**
 * Composable to manage the state of uploaded/selected files in forms.
 * Prevents redundant uploads, tracks deletions, and formats payloads.
 * Works for both single MediaValue fields and MediaValue[] (multi file) fields.
 */
// eslint-disable-next-line max-lines-per-function
export function useFormMedia() {
  const { mutateAsync: uploadImageMut } = useUploadImage();
  const isUploading = ref(false);

  /**
   * Scans the form values recursively, uploads any newly selected/changed files
   * in parallel, and caches the returned mediaId in the field values.
   */
  const uploadFormMedia = async (
    values: object,
    ...[context, setFieldValue]: UploadFormMediaArgs
  ): Promise<void> => {
    isUploading.value = true;
    try {
      const uploadPromises: Promise<void>[] = [];

      walkMediaValues(values, (mediaVal, _key, path) => {
        const file = mediaVal.file;

        // If the user changed the file, we have a File object, and it hasn't been uploaded yet
        if (mediaVal.isChanged && file && !mediaVal.mediaId) {
          const promise = (async () => {
            const mediaId = await uploadImageMut(Object.assign({}, context, { files: [file] }));

            mediaVal.mediaId = mediaId;

            if (setFieldValue) {
              setFieldValue(path, { ...mediaVal });
            }
          })();
          uploadPromises.push(promise);
        }
      });

      await Promise.all(uploadPromises);
    } finally {
      isUploading.value = false;
    }
  };

  /**
   * Extracts lists for mediaIdsToAdd and mediaUrlsToRemove for the API payload.
   * Works for both single MediaValue fields and MediaValue[] (multi file) fields.
   */
  function extractMediaPayload(
    values: object,
    options?: {
      usePayloadItems?: boolean;
    }
  ): MediaPayload {
    const usePayloadItems = options?.usePayloadItems ?? false;
    const mediaIdsToAdd: (MediaPayloadItem | string)[] = [];
    const mediaUrlsToRemove: string[] = [];

    walkMediaValues(values, (mediaVal, key) => {
      if (mediaVal.isChanged) {
        if (mediaVal.mediaId) {
          if (usePayloadItems) {
            mediaIdsToAdd.push({ id: mediaVal.mediaId, key });
          } else {
            mediaIdsToAdd.push(mediaVal.mediaId);
          }
        }
        if (mediaVal.wasRemoved && mediaVal.initialUrl) {
          mediaUrlsToRemove.push(mediaVal.initialUrl);
        }
      }
    });

    return {
      mediaIdsToAdd: mediaIdsToAdd as MediaPayloadItem[] | string[],
      mediaUrlsToRemove,
    };
  }

  return {
    isUploading,
    uploadFormMedia,
    extractMediaPayload,
  };
}
