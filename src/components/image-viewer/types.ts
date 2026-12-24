import type { ImageViewerLabels } from './labels';
import type { ViewerImage, ViewerImages } from './images';

export type { ViewerImage, ViewerImages, ImageViewerLabels };

/** The buttons of the toolbar, so a project can show only some of them. */
export type ImageViewerAction =
  'zoom' | 'actualSize' | 'rotate' | 'flip' | 'reset' | 'fullscreen' | 'download';

export const allImageViewerActions: readonly ImageViewerAction[] = [
  'zoom',
  'actualSize',
  'rotate',
  'flip',
  'reset',
  'fullscreen',
  'download',
];

export interface ImageViewerProps {
  /** One image (a url or an object) or a list of them. */
  images: ViewerImages;
  /** Whether the viewer is open (`v-model:open`). */
  open?: boolean;
  /** The shown image of a list (`v-model:index`). */
  index?: number;
  /** The toolbar buttons to show. Default: all. */
  actions?: readonly ImageViewerAction[];
  /** Shows the strip of thumbnails when there is more than one image. Default `true`. */
  showThumbnails?: boolean;
  /** Previous on the first image goes to the last, and the other way round. */
  loop?: boolean;
  /** Smallest and largest zoom, as a multiple of the fitted size. */
  minZoom?: number;
  maxZoom?: number;
  /** How much a zoom button changes the scale. */
  zoomStep?: number;
  labels?: Partial<ImageViewerLabels>;
  testId?: string;
}
