import type { VariantProps } from 'class-variance-authority';
import { cva } from 'class-variance-authority';

export { default as Button } from './Button.vue';

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all cursor-pointer disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-border-ring focus-visible:ring-border-ring/50 focus-visible:ring-3 aria-invalid:ring-border-danger/20 dark:aria-invalid:ring-border-danger/40 aria-invalid:border-border-danger",
  {
    variants: {
      variant: {
        default: 'bg-bg-primary-default text-text-base hover:bg-bg-primary-default/90',
        danger:
          'bg-bg-danger-default text-text-base hover:bg-bg-danger-default/90 focus-visible:ring-bg-danger-default/20',
        success:
          'bg-bg-success-default text-text-base hover:bg-bg-success-default/90 focus-visible:ring-bg-success-default/20',
        warning:
          'bg-bg-warning-default text-text-base hover:bg-bg-warning-default/90 focus-visible:ring-bg-warning-default/20',
        ghost: 'hover:bg-bg-hovered text-text-default',
        link: 'text-text-primary underline-offset-4 hover:underline',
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
      outline: {
        true: 'border border-border-base',
      },
    },
    compoundVariants: [
      {
        variant: 'default',
        outline: true,
        class: 'bg-bg-primary-default/10 text-text-primary hover:bg-bg-primary-default/20',
      },
      {
        variant: 'danger',
        outline: true,
        class: 'bg-bg-danger-default/10 text-text-danger hover:bg-bg-danger-default/20',
      },
      {
        variant: 'success',
        outline: true,
        class: 'bg-bg-success-default/10 text-text-success hover:bg-bg-success-default/20',
      },
      {
        variant: 'warning',
        outline: true,
        class: 'bg-bg-warning-default/10 text-text-warning hover:bg-bg-warning-default/20',
      },
    ],
    defaultVariants: {
      variant: 'default',
      size: 'default',
      iconPosition: 'left',
      outline: false,
    },
  }
);
export type ButtonVariants = VariantProps<typeof buttonVariants>;
