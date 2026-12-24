import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadImage, downloadName, isSafeImageSrc, normalizeImages } from './images';

describe('normalizeImages', () => {
  it('takes one url, one object, a list of urls or a list of objects', () => {
    expect(normalizeImages('a.png')).toEqual([{ src: 'a.png' }]);
    expect(normalizeImages({ src: 'a.png', alt: 'A' })).toEqual([{ src: 'a.png', alt: 'A' }]);
    expect(normalizeImages(['a.png', { src: 'b.png' }] as never)).toEqual([
      { src: 'a.png' },
      { src: 'b.png' },
    ]);
  });

  it('drops empty sources and handles nothing', () => {
    expect(normalizeImages(['', 'a.png'])).toEqual([{ src: 'a.png' }]);
    expect(normalizeImages(undefined)).toEqual([]);
  });
});

describe('downloadName', () => {
  it('prefers the name, then the end of the url', () => {
    expect(downloadName({ src: 'https://x.test/a/b%20c.png?v=1', name: 'mine.png' })).toBe(
      'mine.png'
    );
    expect(downloadName({ src: 'https://x.test/a/b%20c.png?v=1' })).toBe('b c.png');
    expect(downloadName({ src: 'https://x.test/' })).toBe('image');
  });
});

describe('isSafeImageSrc', () => {
  it('allows web, blob and data urls and refuses scripts', () => {
    expect(isSafeImageSrc('https://x.test/a.png')).toBe(true);
    expect(isSafeImageSrc('/a.png')).toBe(true);
    expect(isSafeImageSrc('blob:abc')).toBe(true);
    expect(isSafeImageSrc('data:image/png;base64,AAAA')).toBe(true);
    expect(isSafeImageSrc('javascript:alert(1)')).toBe(false);
  });
});

describe('downloadImage', () => {
  afterEach(() => vi.restoreAllMocks());

  const spyLinks = () => {
    const clicks: { href: string; download: string }[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clicks.push({ href: this.getAttribute('href') ?? '', download: this.download });
    });
    return clicks;
  };

  it('saves the fetched blob under the image name', async () => {
    const clicks = spyLinks();
    URL.createObjectURL = vi.fn(() => 'blob:saved');
    URL.revokeObjectURL = vi.fn();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, blob: async () => new Blob(['x']) }))
    );
    await downloadImage({ src: 'https://x.test/p.png', name: 'p.png' });
    expect(clicks).toEqual([{ href: 'blob:saved', download: 'p.png' }]);
  });

  it('falls back to the plain link when the fetch fails', async () => {
    const clicks = spyLinks();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new Error('cors')))
    );
    await downloadImage({ src: 'https://x.test/p.png' });
    expect(clicks).toEqual([{ href: 'https://x.test/p.png', download: 'p.png' }]);
  });

  it('does nothing for an unsafe url', async () => {
    const clicks = spyLinks();
    await downloadImage({ src: 'javascript:alert(1)' });
    expect(clicks).toEqual([]);
  });
});
