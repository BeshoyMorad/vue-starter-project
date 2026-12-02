import { inject, provide, type HTMLAttributes, type InjectionKey } from 'vue';
import type { InputColorLabels } from './labels';

export interface ColorPaletteProps {
  labels: InputColorLabels;
  color: string;
  rgbDisplay: string;
  presets?: string[];
  showPresets?: boolean;
  showCustomPicker?: boolean;
  showEyeDropper?: boolean;
  hasEyeDropper?: boolean;
  testId: string;
  isCopied: boolean;
}

/**
 * State and handlers `BaseInputColor` shares with its variant components. Internal to the field:
 * the variants only render, `BaseInputColor` owns the behavior.
 */
export interface ColorFieldContext {
  testId: string;
  disabled: boolean;
  readonly: boolean;
  placeholder: string | undefined;
  modelValue: string | undefined;
  activeColor: string;
  isValidHex: boolean;
  isColorInvalid: boolean;
  computedErrorMessage: string;
  showError: boolean;
  isPopoverOpen: boolean;
  isCopied: boolean;
  hasEyeDropper: boolean;
  shouldShowInput: boolean;
  shapeClass: string;
  rightPaddingClass: string;
  wrapperClass: HTMLAttributes['class'];
  inputClass: HTMLAttributes['class'];
  triggerClass: HTMLAttributes['class'];
  wheelClass: HTMLAttributes['class'];
  showEyeDropper: boolean;
  showCopy: boolean;
  text: InputColorLabels;
  paletteProps: ColorPaletteProps;
  openNativePicker: () => void;
  openEyeDropper: () => Promise<void>;
  copyColor: () => Promise<void>;
  handleTextInput: (event: Event) => void;
  handleBlur: () => void;
  selectPreset: (color: string) => void;
}

const COLOR_FIELD: InjectionKey<ColorFieldContext> = Symbol('colorField');

export const provideColorField = (context: ColorFieldContext) => provide(COLOR_FIELD, context);

export function useColorFieldContext(): ColorFieldContext {
  const context = inject(COLOR_FIELD);
  if (!context) throw new Error('Color field variants must be rendered inside BaseInputColor.');
  return context;
}
