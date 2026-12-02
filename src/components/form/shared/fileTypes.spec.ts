import { describe, it, expect } from 'vitest';
import { getFileExtension, isImageExtension, isImageMimeType } from './fileTypes';

describe('file-upload helpers', () => {
  describe('getFileExtension', () => {
    it.each([
      ['photo.png', 'png'],
      ['PHOTO.PNG', 'png'],
      ['archive.tar.gz', 'gz'],
      ['https://cdn.example.com/a/photo.jpg?v=2#top', 'jpg'],
      ['no-extension', ''],
      ['', ''],
    ])('%s -> %s', (input, expected) => {
      expect(getFileExtension(input)).toBe(expected);
    });
  });

  describe('isImageMimeType', () => {
    it('checks the image/ prefix', () => {
      expect(isImageMimeType('image/png')).toBe(true);
      expect(isImageMimeType('application/pdf')).toBe(false);
    });
  });

  describe('isImageExtension', () => {
    it('recognizes image names and urls', () => {
      expect(isImageExtension('photo.png')).toBe(true);
      expect(isImageExtension('https://cdn.example.com/photo.JPG?x=1')).toBe(true);
    });

    it('rejects other files and names without an extension', () => {
      expect(isImageExtension('doc.pdf')).toBe(false);
      expect(isImageExtension('photo')).toBe(false);
    });
  });
});
