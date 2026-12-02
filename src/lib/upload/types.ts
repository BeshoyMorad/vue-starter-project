// Headless upload types. This folder must not import Vue, Axios, TanStack or any app code: it is
// the part of the upload stack that survives swapping the HTTP client, the storage provider or
// the shape of what the backend returns.

declare global {
  /**
   * What your backend wants to know about an upload besides the files: a service type, a folder, a
   * visibility flag. It is empty here on purpose. Describe yours once, in your app:
   *
   *   declare global { interface UploadContext { serviceType: string } }
   *
   * Leave it empty when the backend needs nothing else. Forms pass it to `uploadFormMedia`, and your
   * uploader receives it next to the files.
   */
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- empty so an app can add fields by declaration merging
  interface UploadContext {}
}

export interface UploadRequest extends UploadContext {
  files: File[];
}

/**
 * Moves the files to storage and resolves to the reference the API takes afterwards: an id, a
 * key or a url, as the backend calls it. It is stored in `MediaValue.mediaId`.
 */
export type FileUploader = (request: UploadRequest) => Promise<string>;
