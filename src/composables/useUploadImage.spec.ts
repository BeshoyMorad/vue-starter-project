import { describe, it, expect, vi, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { createTestingPinia } from '@pinia/testing';
import { server } from '@/tests/setup';
import { setupComposable } from '@/tests/composableHarness';
import { error } from '@/utils/toast';
import { useUploadImage } from './useUploadImage';

vi.mock('@/utils/toast', () => ({ error: vi.fn() }));

const file = (name: string) => new File(['x'], name, { type: 'image/png' });

const presign = (body: object, status = 200) =>
  server.use(http.post('*/storage/presigned-url', () => HttpResponse.json(body, { status })));

describe('useUploadImage', () => {
  beforeEach(() => {
    createTestingPinia({ stubActions: false });
    vi.mocked(error).mockClear();
  });

  it('resolves to an empty id without any request when there are no files', async () => {
    const upload = setupComposable(() => useUploadImage());

    await expect(upload.mutateAsync({ serviceType: 'PHOTO', files: [] })).resolves.toBe('');
  });

  it('requests presigned urls, uploads each file with its own content type, and returns the media id', async () => {
    let requested: unknown;
    const uploaded: string[] = [];
    server.use(
      http.post('*/storage/presigned-url', async ({ request }) => {
        requested = await request.json();
        return HttpResponse.json({
          message: 'ok',
          data: {
            mediaId: 'media-1',
            presignedUrls: ['https://s3.test/a', 'https://s3.test/b'],
          },
        });
      }),
      http.put('https://s3.test/:key', ({ request, params }) => {
        uploaded.push(`${String(params.key)}:${request.headers.get('content-type')}`);
        return new HttpResponse(null, { status: 200 });
      })
    );
    const upload = setupComposable(() => useUploadImage());

    const mediaId = await upload.mutateAsync({
      serviceType: 'PHOTO',
      files: [file('a.png'), file('b.png')],
    });

    expect(mediaId).toBe('media-1');
    expect(requested).toEqual({
      serviceType: 'PHOTO',
      media: [
        { fileSize: 1, contentType: 'image/png' },
        { fileSize: 1, contentType: 'image/png' },
      ],
    });
    expect(uploaded.sort()).toEqual(['a:image/png', 'b:image/png']);
  });

  it('fails and notifies when the number of presigned urls does not match', async () => {
    presign({ message: 'ok', data: { mediaId: 'm', presignedUrls: ['https://s3.test/a'] } });
    const upload = setupComposable(() => useUploadImage());

    await expect(
      upload.mutateAsync({ serviceType: 'PHOTO', files: [file('a.png'), file('b.png')] })
    ).rejects.toThrow('Failed to retrieve presigned URLs');

    expect(error).toHaveBeenCalledWith('Failed to retrieve presigned URLs');
  });

  it('fails when the backend returns more urls than files, without uploading anything', async () => {
    let puts = 0;
    presign({
      message: 'ok',
      data: { mediaId: 'm', presignedUrls: ['https://s3.test/a', 'https://s3.test/b'] },
    });
    server.use(
      http.put('https://s3.test/:key', () => {
        puts += 1;
        return new HttpResponse(null, { status: 200 });
      })
    );
    const upload = setupComposable(() => useUploadImage());

    await expect(
      upload.mutateAsync({ serviceType: 'PHOTO', files: [file('a.png')] })
    ).rejects.toThrow('Failed to retrieve presigned URLs');

    expect(puts).toBe(0);
  });

  it('fails and notifies when storage rejects a file', async () => {
    presign({ message: 'ok', data: { mediaId: 'm', presignedUrls: ['https://s3.test/a'] } });
    server.use(http.put('https://s3.test/:key', () => new HttpResponse(null, { status: 403 })));
    const upload = setupComposable(() => useUploadImage());

    await expect(
      upload.mutateAsync({ serviceType: 'PHOTO', files: [file('a.png')] })
    ).rejects.toThrow('Upload to storage failed (403)');

    expect(error).toHaveBeenCalledWith('Upload to storage failed (403)');
  });

  it('notifies with the backend message when the request fails', async () => {
    presign({ message: 'File too large' }, 422);
    const upload = setupComposable(() => useUploadImage());

    await expect(
      upload.mutateAsync({ serviceType: 'PHOTO', files: [file('a.png')] })
    ).rejects.toThrow();

    expect(error).toHaveBeenCalledWith('File too large');
  });

  it('notifies with a generic message when the failure has no message', async () => {
    presign({}, 422);
    const upload = setupComposable(() => useUploadImage());

    await expect(
      upload.mutateAsync({ serviceType: 'PHOTO', files: [file('a.png')] })
    ).rejects.toThrow();

    expect(error).toHaveBeenCalledWith('Failed to upload files');
  });
});
