// The value a media field holds, and helpers to build and serialize it. No upload logic here:
// the upload flow is `useFormMedia`, which is specific to the app's storage endpoint.

export interface MediaValue {
  file: File | null; // The local file selected by the user
  tempUrl: string; // The local blob preview URL
  mediaId: string | null; // The uploaded media ID (cached after upload)
  initialUrl: string | null; // The initial URL from the server (if edit mode)
  isChanged: boolean; // Whether the user modified the field (selected new or removed)
  wasRemoved: boolean; // Whether the initial URL was removed or replaced
  fileName?: string; // Display name, used for non-image files and existing server files
}

export interface MediaPayloadItem {
  id: string;
  key: string;
}

export interface MediaPayload {
  mediaIdsToAdd: MediaPayloadItem[] | string[];
  mediaUrlsToRemove: string[];
}

/**
 * Checks if a value matches the shape of a MediaValue object.
 */
export function isMediaValue(val: unknown): val is MediaValue {
  return (
    val !== null &&
    typeof val === 'object' &&
    'file' in val &&
    'tempUrl' in val &&
    'mediaId' in val &&
    'initialUrl' in val &&
    'isChanged' in val &&
    'wasRemoved' in val
  );
}

/**
 * Normalizes an initial media URL/ID into a clean MediaValue structure.
 */
export function createMediaValue(initialUrl?: string | null, fileName?: string): MediaValue {
  return {
    file: null,
    tempUrl: '',
    mediaId: null,
    initialUrl: initialUrl || null,
    isChanged: false,
    wasRemoved: false,
    fileName,
  };
}

/**
 * Builds the initial MediaValue[] for a multi FileUpload field in edit mode,
 * from a list of existing server URLs (optionally with display names).
 */
export function createMediaValueList(
  items: (string | { url: string; fileName?: string })[]
): MediaValue[] {
  return items.map((item) => {
    const isObj = typeof item === 'object';
    return createMediaValue(isObj ? item.url : item, isObj ? item.fileName : undefined);
  });
}

/**
 * Recursively scans an object (or array) for MediaValue instances and executes
 * a callback on each. Supports both single MediaValue fields and MediaValue[]
 * fields (e.g. a multi file upload), producing bracket-notation paths like
 * `attachments[0]` for array items so paths stay compatible with vee-validate's
 * setFieldValue / lodash-style path setters.
 */
export function walkMediaValues(
  obj: unknown,
  callback: (
    mediaVal: MediaValue,
    key: string,
    path: string,
    parent: Record<string, unknown> | unknown[]
  ) => void,
  path = ''
): void {
  if (!obj || typeof obj !== 'object') {
    return;
  }

  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      const currentPath = `${path}[${idx}]`;
      if (isMediaValue(item)) {
        callback(item, String(idx), currentPath, obj);
      } else if (item && typeof item === 'object') {
        walkMediaValues(item, callback, currentPath);
      }
    });
    return;
  }

  const record = obj as Record<string, unknown>;
  for (const key in record) {
    const val = record[key];
    const currentPath = path ? `${path}.${key}` : key;
    if (isMediaValue(val)) {
      callback(val, key, currentPath, record);
    } else if (val && typeof val === 'object') {
      // Handles both nested objects and arrays of MediaValue (or arrays of objects containing them)
      walkMediaValues(val, callback, currentPath);
    }
  }
}

/**
 * Serializes all MediaValue properties in the values object into string (URL/ID)
 * or null values, preparing it for simple API payloads.
 */
export function serializeMediaValues(values: Record<string, unknown>): Record<string, unknown> {
  const serializeValue = (val: unknown): unknown => {
    if (isMediaValue(val)) {
      return val.isChanged ? val.mediaId : val.initialUrl;
    }
    if (Array.isArray(val)) {
      return val.map(serializeValue);
    }
    if (val && typeof val === 'object') {
      const obj = val as Record<string, unknown>;
      const res: Record<string, unknown> = {};
      for (const k in obj) {
        res[k] = serializeValue(obj[k]);
      }
      return res;
    }
    return val;
  };

  return serializeValue(values) as Record<string, unknown>;
}
