import type { ButtonVariants } from '@/components/ui/button';
import type { FormFieldSize } from '@/components/form/types';

/** The dialog shown before the switch changes. Every text has an English default. */
export interface ConfirmSwitchDialog {
  icon?: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: ButtonVariants['variant'];
}

export interface ConfirmSwitchProps {
  testId: string;
  /** The text next to the switch. */
  label?: string;
  size?: FormFieldSize;
  disabled?: boolean;
  /** Dialog for turning the switch on. */
  confirmOn?: ConfirmSwitchDialog;
  /** Dialog for turning the switch off. */
  confirmOff?: ConfirmSwitchDialog;
  /**
   * Runs when the user confirms, with the value the switch is going to. The dialog shows its
   * loading state until the promise settles. The switch changes only when it resolves; when it
   * rejects, the switch keeps its value.
   */
  confirmAction?: (next: boolean) => unknown;
}
