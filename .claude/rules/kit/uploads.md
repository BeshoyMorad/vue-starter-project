---
paths:
  - "**/*.vue"
  - "src/composables/**"
  - "src/components/form/**"
  - "**/schemas/**/*.ts"
---

# Kit uploads

Every upload goes through one pipeline.

- Forms use `Field.ImageUpload` / `Field.FileUpload`. The value is a `MediaValue` (`@/utils/media`). Never build your own `<input type="file">`, `FileReader`, `FormData` or XHR upload.
- Upload on submit with `useFormMedia` from `@/composables`, before the mutation:

  ```ts
  const { uploadFormMedia, extractMediaPayload, isUploading } = useFormMedia();
  await uploadFormMedia(values, context, setFieldValue);
  const { mediaIdsToAdd, mediaUrlsToRemove } = extractMediaPayload(values);
  ```

  `serializeMediaValues(values)` is the alternative when the API takes one id or url per field. Payloads never contain a `File`, a `tempUrl` or a whole `MediaValue`. Disable submit while `isUploading` or the mutation is pending.
- How files reach storage is the project's `FileUploader` (`(request) => Promise<string>`), set once with `configureUpload({ uploader })` from `@/lib/upload`. It resolves to the id, key or url the API takes. `useUploadImage` is the only composable that calls it; do not add another upload service.
- What the backend needs besides the files is the global `UploadContext` interface, empty until the project declares it in a `.d.ts` (`declare global { interface UploadContext { serviceType: string } }`). Forms pass it as the second argument of `uploadFormMedia`; with an empty context they call `uploadFormMedia(values)`.
- Both uploaders take dropped files and show the drag state on every layout; do not write `dragover`/`drop` handlers. A custom layout uses `useDropzone`, `intakeFiles` and `DropOverlay` from `@/components/form/shared`.
- Schemas use `rules.media()` (or `rules.media({ required: false })`). `accept` and `maxSize` on the field are UX; the backend validates again.
- Edit forms start from `createMediaValue` / `createMediaValueList`. Removed server files go to `mediaUrlsToRemove`. A retried submit does not re-upload files that already have a `mediaId`.
