import type { FileUploader } from './types';

// How files reach storage is a property of the project: set the uploader once at startup.

let uploader: FileUploader | undefined;

/** Sets the uploader every form uses. You write it: presigned urls, one endpoint, any storage. */
export function configureUpload(next: { uploader: FileUploader }): void {
  uploader = next.uploader;
}

export function resetUploadConfig(): void {
  uploader = undefined;
}

export function resolveUploader(): FileUploader {
  if (!uploader) {
    throw new Error('[upload] No uploader. Call configureUpload({ uploader }) once at startup.');
  }
  return uploader;
}
