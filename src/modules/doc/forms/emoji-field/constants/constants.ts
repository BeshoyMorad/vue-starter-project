export const EMOJI_IMPORT_CODE = `import { Field, EmojiPickerPanel } from '@/components';
`;

export const EMOJI_BASIC_CODE = `<Field.EmojiPicker v-model="mood" label="Mood" test-id="mood" />`;

export const EMOJI_SELECT_CODE = `<!-- select gives the character, its name and its code. -->
<Field.EmojiPicker
  v-model="mood"
  clearable
  label="Mood"
  test-id="mood"
  @select="({ emoji, label, hexcode }) => save(emoji, label, hexcode)"
/>`;

export const EMOJI_LOCALE_CODE = `<!-- Names and search follow the locale. Languages without a list (Arabic) use English. -->
<Field.EmojiPicker v-model="mood" locale="fr" label="Humeur" test-id="mood-fr" />`;

export const EMOJI_OPTIONS_CODE = `<Field.EmojiPicker
  v-model="mood"
  :recent="false"
  hide-skin-tones
  :exclude="['💩']"
  :columns="6"
  label="Reaction"
  test-id="reaction"
/>`;

export const EMOJI_PANEL_CODE = `<!-- The panel alone, to put in your own popover, message box or toolbar. -->
<EmojiPickerPanel :model-value="last" @select="({ emoji }) => (last = emoji)" />`;

export const EMOJI_FORM_CODE = `const schema = yup.object({
  // An emoji is a string: required, like any text.
  mood: rules.text({ label: 'Mood' }),
});

<Field.EmojiPicker name="mood" label="Mood" test-id="mood" />`;

export const EMOJI_DOC = {
  title: 'Emoji Picker',
  description:
    'Chooses one emoji and emits it as a string. The lists come from emojibase-data and load per language only when the picker opens, so nothing is added to the first bundle.',
  import: {
    title: 'Import',
    description: 'A field like the others, plus the panel for custom layouts.',
  },
  examples: {
    title: 'Examples',
    description: 'Search, categories, skin tones and recently used emojis are built in.',
  },
  basic: {
    title: 'Basic',
    description: 'The value is the emoji character, or an empty string.',
    howToUse: 'Use v-model or bind by name in a form.',
  },
  select: {
    title: 'Selection details and clear',
    description: 'Store more than the character, and let the user remove the choice.',
    howToUse: 'clearable shows a clear button. @select receives { emoji, label, hexcode }.',
  },
  locale: {
    title: 'Language',
    description: 'Emoji names and the search follow the locale.',
    howToUse: 'locale="es" | "fr" | "de" | "ja" | "zh" ... (en is the default).',
  },
  options: {
    title: 'Options',
    description: 'Turn off the recent list, hide skin tones, drop emojis or change the grid.',
    howToUse: 'recent, hide-skin-tones, exclude, columns, recent-key.',
  },
  panel: {
    title: 'Panel only',
    description: 'The same grid without the field, for your own popover or toolbar.',
    howToUse: 'EmojiPickerPanel emits select.',
  },
  form: {
    title: 'Form and validation',
    description: 'An empty field holds an empty string, so required rules work as for text.',
    howToUse: 'Bind by name and use rules.text.',
  },
};
