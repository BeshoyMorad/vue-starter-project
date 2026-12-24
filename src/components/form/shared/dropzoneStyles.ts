import { cva, type VariantProps } from 'class-variance-authority';

/**
 * How a dropzone looks while a drag is over it. One place for every upload layout:
 * `active` is a drag the field will take, `reject` one it will not.
 */
export const dropzoneVariants = cva('', {
  variants: {
    state: {
      idle: '',
      active: 'border-border-primary bg-bg-primary-default/10 text-text-primary',
      reject: 'border-border-danger bg-bg-danger-default/10 text-text-danger',
    },
  },
  defaultVariants: { state: 'idle' },
});

export type DropzoneState = NonNullable<VariantProps<typeof dropzoneVariants>['state']>;

/** The state of a dropzone from what the drag does. A disabled field never shows a drag. */
export const dropzoneState = (flags: {
  isDragging: boolean;
  isRejected: boolean;
  disabled?: boolean;
}): DropzoneState => {
  if (flags.disabled || !flags.isDragging) return 'idle';
  return flags.isRejected ? 'reject' : 'active';
};
