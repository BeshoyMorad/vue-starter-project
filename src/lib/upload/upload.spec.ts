import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { configureUpload, resetUploadConfig, resolveUploader, type FileUploader } from './index';

// The test setup configures the starter's uploader; these specs start from nothing.
beforeEach(resetUploadConfig);
afterEach(resetUploadConfig);

describe('upload config', () => {
  it('fails with a clear message when nothing is configured', () => {
    expect(() => resolveUploader()).toThrow(/No uploader.*configureUpload/);
  });

  it('returns the configured uploader, and reset clears it', () => {
    const uploader: FileUploader = async () => 'id';
    configureUpload({ uploader });

    expect(resolveUploader()).toBe(uploader);
    resetUploadConfig();
    expect(() => resolveUploader()).toThrow();
  });
});
