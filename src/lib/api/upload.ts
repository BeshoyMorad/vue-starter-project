import type { ApiResponse } from '@/types/api';
import type { FileUploader } from '@/lib/upload';
import { api } from './client';
import { apiRoute } from './endpoints';

// The starter's storage backend: ask `storage.presigned-url` for one url per file and one media
// id, then PUT the files. Another backend replaces this file with its own `FileUploader`, and the
// `configureUpload` call in `main.ts` keeps pointing at it.

interface PresignedResponse {
  mediaId: string;
  presignedUrls: string[];
}

// A bare fetch on purpose: the shared `api` interceptors would attach auth headers or overwrite
// Content-Type, and the storage provider (S3) rejects the request.
async function putToStorage(url: string, file: File): Promise<void> {
  // `fetch` sends the file's own type as Content-Type.
  const response = await fetch(url, { method: 'PUT', body: file });
  if (!response.ok) throw new Error(`Upload to storage failed (${response.status})`);
}

export const starterUploader: FileUploader = async ({ serviceType, files }) => {
  const media = files.map((file) => ({ fileSize: file.size, contentType: file.type }));
  const response = await api.post<ApiResponse<PresignedResponse>>(
    apiRoute('storage.presigned-url'),
    { serviceType, media }
  );
  const { mediaId, presignedUrls } = response.data.data;

  if (!presignedUrls || presignedUrls.length !== files.length) {
    throw new Error('Failed to retrieve presigned URLs');
  }

  await Promise.all(
    files.map((file, index) => {
      const url = presignedUrls[index];
      if (!url) throw new Error('Failed to retrieve presigned URLs');
      return putToStorage(url, file);
    })
  );
  return mediaId;
};
