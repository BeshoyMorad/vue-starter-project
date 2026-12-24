/** One picture in the viewer. A plain string is the same as `{ src }`. */
export interface ViewerImage {
  src: string;
  alt?: string;
  /** Smaller picture for the thumbnail strip. Defaults to `src`. */
  thumbnail?: string;
  /** The file name used when downloading. Defaults to the end of the url. */
  name?: string;
  /** Text shown under the picture. */
  caption?: string;
}

export type ViewerImages = string | ViewerImage | ViewerImage[] | string[];

/** The list the viewer works with, from one image, a list of urls or a list of objects. */
export function normalizeImages(images: ViewerImages | undefined): ViewerImage[] {
  if (!images) return [];
  const list: (string | ViewerImage)[] = Array.isArray(images) ? images : [images];
  return list
    .map((item) => (typeof item === 'string' ? { src: item } : item))
    .filter((item) => Boolean(item.src));
}

/** The file name to save an image as: its own name, else the last part of the url. */
export function downloadName(image: ViewerImage, fallback = 'image'): string {
  if (image.name) return image.name;
  try {
    const last = new URL(image.src, 'http://local').pathname.split('/').filter(Boolean).pop();
    return last ? decodeURIComponent(last) : fallback;
  } catch {
    return fallback;
  }
}

const SAFE_PROTOCOLS = ['http:', 'https:', 'blob:', 'data:'];

/** False for `javascript:` and other urls that must not be opened or fetched. */
export function isSafeImageSrc(src: string): boolean {
  try {
    const url = new URL(src, 'http://local');
    return SAFE_PROTOCOLS.includes(url.protocol);
  } catch {
    return false;
  }
}

/**
 * Saves an image. Fetching it as a blob makes `download` work for another origin too; when the
 * fetch is refused (CORS) the link is opened with the `download` hint instead.
 */
export async function downloadImage(image: ViewerImage): Promise<void> {
  if (!isSafeImageSrc(image.src)) return;
  const name = downloadName(image);
  const save = (href: string) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = name;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  try {
    const response = await fetch(image.src);
    if (!response.ok) throw new Error(String(response.status));
    const url = URL.createObjectURL(await response.blob());
    save(url);
    // The click has started the download by now.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    save(image.src);
  }
}
