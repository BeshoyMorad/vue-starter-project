export {};

declare global {
  // What the starter's storage backend wants with every upload (see `@/lib/upload`). Change the
  // fields to your backend's, or leave the interface empty when it needs nothing else.
  interface UploadContext {
    serviceType: string;
  }
}
