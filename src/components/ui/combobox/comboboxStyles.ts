export const iconSizesMap = { small: 'md', default: 'default', large: 'xl' } as const;

export const sizeClasses = {
  small: 'h-10 text-xs px-2 py-2',
  default: 'h-10 text-sm px-2 py-2',
  large: 'h-12 text-lg px-4 py-3.5',
} as const;

export const rootBaseClass =
  'group flex w-full min-w-0 items-center cursor-pointer relative select-none rounded-md border-[1.5px] border-border-disabled hover:border-border-primary font-medium focus-within:outline-2 focus-within:outline-border-primary aria-invalid:border-border-danger aria-invalid:hover:border-border-danger disabled:bg-bg-disabled disabled:text-text-disabled disabled:pointer-events-none transition-colors duration-200';
