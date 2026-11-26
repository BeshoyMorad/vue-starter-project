import { useMutation } from '@tanstack/vue-query';
import { resolveUploader, type UploadRequest } from '@/lib/upload';
import { getApiErrorMessage } from '@/utils/apiError';
import { error } from '@/utils/toast';

export type UploadImagePayload = UploadRequest;

/**
 * Mutation that uploads files with the project's uploader (`configureUpload`, set once at
 * startup). `mutateAsync` resolves to the reference to send to the API (an id, a key or a url).
 * In forms do not call it directly: use `useFormMedia().uploadFormMedia`.
 */
export function useUploadImage() {
  return useMutation({
    mutationFn: async (payload: UploadImagePayload) =>
      payload.files.length ? resolveUploader()(payload) : '',
    onError: (err: unknown) => error(getApiErrorMessage(err, 'Failed to upload files')),
  });
}
