import { describe, it, expect, expectTypeOf, vi, beforeEach, afterEach } from 'vitest';
import { createTestingPinia } from '@pinia/testing';
import { setupComposable } from '@/tests/composableHarness';
import { starterUploader } from '@/lib/api/upload';
import { configureUpload, type FileUploader } from '@/lib/upload';
import { error } from '@/utils/toast';
import { createMediaValue } from '@/utils/media';
import { useFormMedia, type SetFieldValue, type UploadFormMediaArgs } from './useFormMedia';

vi.mock('@/utils/toast', () => ({ error: vi.fn() }));

// The project decides how files reach storage and what comes back. These specs run the form
// helpers against a plain multipart endpoint that returns a url, nothing like the starter's.

const picked = (name: string) => ({
  ...createMediaValue(),
  file: new File(['x'], name, { type: 'image/png' }),
  isChanged: true,
});

beforeEach(() => {
  createTestingPinia({ stubActions: false });
  vi.mocked(error).mockClear();
});

afterEach(() => configureUpload({ uploader: starterUploader }));

describe('useFormMedia with another uploader', () => {
  it('stores what the uploader returns and sends it as the payload', async () => {
    // An uploader written by the project: one endpoint that answers with a url.
    const send = vi.fn(async (_files: File[]) => `https://cdn.test/${Math.random()}.png`);
    configureUpload({ uploader: async ({ files }) => send(files) });
    const values = { logo: picked('logo.png'), cover: picked('cover.png') };
    const setFieldValue = vi.fn();
    const { uploadFormMedia, extractMediaPayload } = setupComposable(() => useFormMedia());

    await uploadFormMedia(values, { serviceType: 'ASSET' }, setFieldValue);

    expect(send).toHaveBeenCalledTimes(2);
    expect(values.logo.mediaId).toMatch(/^https:\/\/cdn\.test\//);
    expect(setFieldValue).toHaveBeenCalledWith(
      'logo',
      expect.objectContaining({ mediaId: values.logo.mediaId })
    );
    expect(extractMediaPayload(values).mediaIdsToAdd).toEqual([
      values.logo.mediaId,
      values.cover.mediaId,
    ]);
  });

  it('passes the service type to the uploader, and does not upload a file twice', async () => {
    const uploader = vi.fn<FileUploader>(async () => 'ref-1');
    configureUpload({ uploader });
    const { uploadFormMedia } = setupComposable(() => useFormMedia());
    const values = { doc: picked('a.pdf') };

    await uploadFormMedia(values, { serviceType: 'DOCUMENT' });
    await uploadFormMedia(values, { serviceType: 'DOCUMENT' });

    expect(uploader).toHaveBeenCalledTimes(1);
    expect(uploader).toHaveBeenCalledWith({ serviceType: 'DOCUMENT', files: [values.doc.file] });
  });

  it('shows one error and rethrows when the uploader fails, and resets isUploading', async () => {
    configureUpload({
      uploader: async () => {
        throw new Error('Quota exceeded');
      },
    });
    const { uploadFormMedia, isUploading } = setupComposable(() => useFormMedia());

    await expect(uploadFormMedia({ a: picked('a.png') }, { serviceType: 'PHOTO' })).rejects.toThrow(
      'Quota exceeded'
    );

    expect(error).toHaveBeenCalledWith('Quota exceeded');
    expect(isUploading.value).toBe(false);
  });

  it('fails clearly when no uploader is configured', async () => {
    const { resetUploadConfig } = await import('@/lib/upload');
    resetUploadConfig();
    const { uploadFormMedia } = setupComposable(() => useFormMedia());

    await expect(uploadFormMedia({ a: picked('a.png') }, { serviceType: 'PHOTO' })).rejects.toThrow(
      /No uploader/
    );
  });
});

// The upload context is the app's: the compiler asks for it only when the app declared required
// fields. (`UploadContext` of the starter has `serviceType`, see `types/upload.d.ts`.)
describe('UploadFormMediaArgs', () => {
  type Call<TContext> = (...args: UploadFormMediaArgs<TContext>) => void;
  const noop = () => {};

  it('can be left out when the context is empty or all optional', () => {
    const empty: Call<Record<string, never>> = noop;
    const optional: Call<{ folder?: string }> = noop;

    empty();
    optional();
    optional({ folder: 'a' });
    expect(true).toBe(true);
  });

  it('is required when the context has required fields', () => {
    const required: Call<{ serviceType: string }> = noop;

    required({ serviceType: 'PHOTO' });
    // @ts-expect-error the context is required when it has required fields
    required();
    // @ts-expect-error the fields must be the declared ones
    required({ folder: 'a' });
    expect(true).toBe(true);
  });

  it('is required in the starter, which declared serviceType', () => {
    expectTypeOf<UploadFormMediaArgs>().toEqualTypeOf<
      [context: { serviceType: string }, setFieldValue?: SetFieldValue]
    >();
  });
});
