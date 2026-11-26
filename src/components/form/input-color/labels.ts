export interface InputColorLabels {
  /** Trigger button and swatch. */
  chooseColor: string;
  openPalette: string;
  pickHint: string;
  invalidColor: string;
  /** `{color}` is the selected color. */
  selectedColor: string;
  /** `{color}` is the current color. */
  currentColor: string;
  pickColorFromScreen: string;
  copyHex: string;
  /** Validation messages. */
  required: string;
  invalidHex: string;
  /** Palette popover. */
  copyColor: string;
  presets: string;
  customPicker: string;
  eyeDropper: string;
  pickFromScreen: string;
  /** Custom picker. */
  hexValue: string;
  redChannel: string;
  greenChannel: string;
  blueChannel: string;
  switchToRgb: string;
  switchToHex: string;
}

export const defaultInputColorLabels: InputColorLabels = {
  chooseColor: 'Choose color',
  openPalette: 'Open color palette',
  pickHint: 'Click to pick • Esc to cancel',
  invalidColor: 'Invalid color',
  selectedColor: 'Selected color: {color}',
  currentColor: 'Current color: {color}',
  pickColorFromScreen: 'Pick color from screen',
  copyHex: 'Copy color hex',
  required: 'Color is required.',
  invalidHex: 'Please enter a valid hex color (e.g. #3b82f6).',
  copyColor: 'Copy Color',
  presets: 'Presets',
  customPicker: 'Custom Picker',
  eyeDropper: 'Eye Dropper',
  pickFromScreen: 'Pick from Screen',
  hexValue: 'Hex color value',
  redChannel: 'Red channel',
  greenChannel: 'Green channel',
  blueChannel: 'Blue channel',
  switchToRgb: 'Switch to RGB',
  switchToHex: 'Switch to HEX',
};
