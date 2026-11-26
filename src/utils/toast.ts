import { h } from 'vue';
import { toast } from 'vue-sonner';
import { CustomToast } from '@/components/ui/sonner';
import Icon from '@/components/icon/Icon.vue';

// The app's messages: `success('Saved')`, `error('Could not save')`. They work with no setup;
// `<Toaster />` (from `@/components/ui/sonner`) in App.vue shows them.
//
// To use another toast library, change `show()` below. It is the only code that knows about
// vue-sonner; every caller uses the helpers at the bottom.

export type ToastVariant = 'info' | 'success' | 'warn' | 'error';

export interface ToastOptions {
  title?: string;
  body?: string;
  /** Runs when the message is clicked. */
  action?: () => void;
  /** How long the message stays, in milliseconds. */
  duration?: number;
}

/** The title and body shown when a message has none. English by default. */
export type ToastLabels = Record<ToastVariant, { title: string; body: string }>;

export const defaultToastLabels: ToastLabels = {
  info: { title: 'Info', body: 'Information' },
  success: { title: 'Success', body: 'Success' },
  warn: { title: 'Warning', body: 'Warning' },
  error: { title: 'Error', body: 'An error occurred' },
};

let labels: () => ToastLabels = () => defaultToastLabels;

/**
 * Optional. Translates the default titles and bodies. Pass a function so the text follows the
 * current language: `setToastLabels(() => ({ success: { title: t('...'), body: t('...') }, ... }))`.
 */
export function setToastLabels(next: () => ToastLabels): void {
  labels = next;
}

// Class names are written out in full so Tailwind finds them.
const LOOKS = {
  info: {
    method: toast.info,
    icon: 'hugeicons--information-circle',
    iconClass: 'self-start mt-1 bg-blue-600 p-1.5 rounded-md !size-6 !justify-center !items-center',
    closeClass: 'hover:!bg-blue-600 hover:!border-blue-600',
  },
  success: {
    method: toast.success,
    icon: 'hugeicons--tick-02',
    iconClass:
      'self-start mt-1 bg-success-900 p-1.5 rounded-md !size-6 !justify-center !items-center',
    closeClass: 'hover:!bg-success-900 hover:!border-success-900',
  },
  warn: {
    method: toast.warning,
    icon: 'hugeicons--alert-02',
    iconClass:
      'self-start mt-1 bg-yellow-600 p-1.5 rounded-md !size-6 !justify-center !items-center',
    closeClass: 'hover:!bg-yellow-600 hover:!border-yellow-600',
  },
  error: {
    method: toast.error,
    icon: 'hugeicons--cancel-circle',
    iconClass: 'self-start mt-1 bg-red-600 p-1.5 rounded-md !size-6 !justify-center !items-center',
    closeClass: 'hover:!bg-red-600 hover:!border-red-600',
  },
} as const satisfies Record<ToastVariant, unknown>;

/** Shows one message. The card is `CustomToast`; colors and position are in `Sonner.vue`. */
function show(variant: ToastVariant, options: ToastOptions): void {
  const look = LOOKS[variant];
  const fallback = labels()[variant];

  look.method(
    h(CustomToast, {
      title: options.title || fallback.title,
      body: options.body || fallback.body,
      duration: options.duration,
      onClick: options.action,
    }),
    {
      duration: options.duration,
      icon: h(Icon, { icon: look.icon, class: 'size-4 text-white' }),
      class: options.action ? 'cursor-pointer' : '',
      classes: { icon: look.iconClass, closeButton: look.closeClass },
    }
  );
}

export const notify = (variant: ToastVariant, options: ToastOptions = {}) => show(variant, options);

export const info = (title?: string, body?: string, action?: () => void) =>
  show('info', { title, body, action });

export const success = (body?: string) => show('success', { body });

export const error = (body?: string) => show('error', { body });

export const warn = (body?: string) => show('warn', { body });
