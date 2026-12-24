export interface ImageViewerLabels {
  /** The accessible name of the viewer dialog. */
  title: string;
  close: string;
  zoomIn: string;
  zoomOut: string;
  /** Back to the fitted size. */
  fit: string;
  /** One image pixel per screen pixel. */
  actualSize: string;
  rotateLeft: string;
  rotateRight: string;
  flipHorizontal: string;
  flipVertical: string;
  /** Undoes zoom, rotation and flips. */
  reset: string;
  fullscreen: string;
  exitFullscreen: string;
  download: string;
  previous: string;
  next: string;
  /** `{current}` and `{total}` are numbers. */
  counter: string;
  thumbnails: string;
  /** The label of a thumbnail; `{index}` is its number. */
  thumbnail: string;
  /** Shown when the picture cannot be loaded. */
  failed: string;
}

export const defaultImageViewerLabels: ImageViewerLabels = {
  title: 'Image viewer',
  close: 'Close',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit to screen',
  actualSize: 'Actual size',
  rotateLeft: 'Rotate left',
  rotateRight: 'Rotate right',
  flipHorizontal: 'Flip horizontally',
  flipVertical: 'Flip vertically',
  reset: 'Reset',
  fullscreen: 'Full screen',
  exitFullscreen: 'Exit full screen',
  download: 'Download',
  previous: 'Previous image',
  next: 'Next image',
  counter: '{current} of {total}',
  thumbnails: 'Images',
  thumbnail: 'Show image {index}',
  failed: 'This image could not be loaded',
};
