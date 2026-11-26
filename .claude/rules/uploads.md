---
paths:
  - "**/*.vue"
  - "src/composables/**"
  - "src/components/form/**"
  - "**/schemas/**/*.ts"
---

# Images and files

Every upload in the system goes through one pipeline.

- Forms use `Field.ImageUpload` / `Field.FileUpload`. The field value is a `MediaValue` (`src/types/media.ts`). Never build your own `<input type="file">`, `FileReader`, `FormData` or `XMLHttpRequest` upload.
- Upload on submit with `useFormMedia` from `@/composables`, before the mutation:

  ```ts
  const { uploadFormMedia, extractMediaPayload, isUploading } = useFormMedia();
  await uploadFormMedia(values, { serviceType: 'PHOTO' }, setFieldValue);
  const { mediaIdsToAdd, mediaUrlsToRemove } = extractMediaPayload(values);
  ```

  `serializeMediaValues(values)` is the alternative when the API takes one id/url per field. Payloads never contain a `File`, a `tempUrl` or a whole `MediaValue`. Disable the submit button while `isUploading` or the mutation is pending.
- `src/composables/useUploadImage.ts` is the only composable that uploads. Do not call it from a component for a form field, and do not add a second upload composable, service or endpoint helper.
- What the backend wants to know about an upload besides the files (`serviceType` here) is the app's `UploadContext`, declared once in `src/types/upload.d.ts`. Forms pass it as the second argument of `uploadFormMedia`; your uploader receives it next to the files. Another backend changes that declaration (or leaves it empty, and then forms call `uploadFormMedia(values)`); no kit file changes.
- How files reach storage is your own `FileUploader` (`(request) => Promise<string>`, the request being the context plus `files`), set once with `configureUpload({ uploader })` in `main.ts`. The starter's is `src/lib/api/upload.ts` (presigned URL + PUT). For another backend write another uploader (presigned urls, one multipart endpoint, any storage) that resolves to the id, key or url your API takes afterwards. Do not add a mapping layer beside it.
- `MediaValue.mediaId` holds whatever reference the uploader returned (an id, a key or a url). `extractMediaPayload` keeps the `mediaIdsToAdd` and `mediaUrlsToRemove` names; map them to your API's names in the service.
- Schemas use `rules.media()` (or `rules.media({ required: false })`) from `@/lib/yup`. Type and size limits are set on the field (`accept`, `maxSize`) and are not trusted alone: the backend validates too.
- Edit forms start from `createMediaValue` / `createMediaValueList`. Removed server files go to `mediaUrlsToRemove`. Retrying a failed submit must not re-upload files that already have a `mediaId` (`uploadFormMedia` skips them).
- Upload errors are shown by `useUploadImage` through `@/utils/apiError`. Do not toast them again.
