import type { VariantProps } from 'class-variance-authority';
import { cva } from 'class-variance-authority';

export { default as Button } from './Button.vue';

export const buttonKinds = ['fill', 'outline', 'ghost', 'link'] as const;

/**
 * `variant` is the colour (default, danger, success, warning), `kind` is the shape (fill, outline,
 * ghost, link). Every colour exists in every kind.
 */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all cursor-pointer disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-border-ring focus-visible:ring-border-ring/50 focus-visible:ring-3 aria-invalid:ring-border-danger/20 dark:aria-invalid:ring-border-danger/40 aria-invalid:border-border-danger",
  {
    variants: {
      variant: {
        default: '',
        danger: 'focus-visible:ring-bg-danger-default/20',
        success: 'focus-visible:ring-bg-success-default/20',
        warning: 'focus-visible:ring-bg-warning-default/20',
      },
      kind: {
        fill: '',
        outline: 'border border-border-base',
        ghost: '',
        link: 'underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        'icon-sm': 'size-8',
        icon: 'size-9',
        'icon-lg': 'size-10',
      },
      iconPosition: {
        left: '',
        right: 'flex-row-reverse',
      },
    },
    compoundVariants: [
      {
        variant: 'default',
        kind: 'fill',
        class: 'bg-bg-primary-default text-text-base hover:bg-bg-primary-default/90',
      },
      {
        variant: 'danger',
        kind: 'fill',
        class: 'bg-bg-danger-default text-text-base hover:bg-bg-danger-default/90',
      },
      {
        variant: 'success',
        kind: 'fill',
        class: 'bg-bg-success-default text-text-base hover:bg-bg-success-default/90',
      },
      {
        variant: 'warning',
        kind: 'fill',
        class: 'bg-bg-warning-default text-text-base hover:bg-bg-warning-default/90',
      },
      {
        variant: 'default',
        kind: 'outline',
        class: 'bg-bg-primary-default/10 text-text-primary hover:bg-bg-primary-default/20',
      },
      {
        variant: 'danger',
        kind: 'outline',
        class: 'bg-bg-danger-default/10 text-text-danger hover:bg-bg-danger-default/20',
      },
      {
        variant: 'success',
        kind: 'outline',
        class: 'bg-bg-success-default/10 text-text-success hover:bg-bg-success-default/20',
      },
      {
        variant: 'warning',
        kind: 'outline',
        class: 'bg-bg-warning-default/10 text-text-warning hover:bg-bg-warning-default/20',
      },
      { variant: 'default', kind: 'ghost', class: 'text-text-default hover:bg-bg-hovered' },
      { variant: 'danger', kind: 'ghost', class: 'text-text-danger hover:bg-bg-danger-default/10' },
      {
        variant: 'success',
        kind: 'ghost',
        class: 'text-text-success hover:bg-bg-success-default/10',
      },
      {
        variant: 'warning',
        kind: 'ghost',
        class: 'text-text-warning hover:bg-bg-warning-default/10',
      },
      { variant: 'default', kind: 'link', class: 'text-text-primary' },
      { variant: 'danger', kind: 'link', class: 'text-text-danger' },
      { variant: 'success', kind: 'link', class: 'text-text-success' },
      { variant: 'warning', kind: 'link', class: 'text-text-warning' },
    ],
    defaultVariants: {
      variant: 'default',
      kind: 'fill',
      size: 'default',
      iconPosition: 'left',
    },
  }
);
export type ButtonVariants = VariantProps<typeof buttonVariants>;
