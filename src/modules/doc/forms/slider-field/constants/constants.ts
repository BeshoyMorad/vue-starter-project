export const SLIDER_IMPORT_CODE = `import { Field } from '@/components';
import { rules } from '@/lib/yup';
`;

export const SLIDER_BASIC_CODE = `<Field.Slider
  v-model="volume"
  label="Volume"
  show-value
  test-id="volume"
/>`;

export const SLIDER_RANGE_CODE = `<!-- An array value gives two thumbs. -->
<Field.Slider
  v-model="price"
  range
  :min="0"
  :max="500"
  :step="10"
  :min-steps-between-thumbs="2"
  show-value
  :format-value="(v) => \`$\${v}\`"
  label="Price"
  test-id="price"
/>`;

export const SLIDER_MARKS_CODE = `<!-- true marks every step; a list marks the values you give. -->
<Field.Slider
  v-model="quality"
  :min="1"
  :max="5"
  :step="1"
  marks
  label="Quality"
  test-id="quality"
/>

<Field.Slider
  v-model="level"
  :marks="[
    { value: 0, label: 'Low' },
    { value: 50, label: 'Medium' },
    { value: 100, label: 'High' },
  ]"
  label="Level"
  test-id="level"
/>`;

export const SLIDER_FORMAT_CODE = `<Field.Slider
  v-model="discount"
  show-value
  :format-value="(v) => \`\${v}%\`"
  label="Discount"
  test-id="discount"
/>`;

export const SLIDER_VERTICAL_CODE = `<div class="h-48">
  <Field.Slider v-model="level" orientation="vertical" label="Level" test-id="vertical" />
</div>`;

export const SLIDER_SIZES_CODE = `<Field.Slider size="small" label="Small" test-id="small" />
<Field.Slider label="Default" test-id="default" />
<Field.Slider size="large" label="Large" test-id="large" />`;

export const SLIDER_STATES_CODE = `<!-- disabled is dimmed; readonly shows the value and does not let it change. -->
<Field.Slider :model-value="40" disabled label="Disabled" test-id="disabled" />
<Field.Slider :model-value="40" readonly label="Read only" test-id="readonly" />`;

export const SLIDER_COMMIT_CODE = `<!-- update:modelValue fires on every step; commit once when the user lets go. -->
<Field.Slider
  v-model="brightness"
  label="Brightness"
  test-id="brightness"
  @commit="(value) => save(value)"
/>`;

export const SLIDER_FORM_CODE = `<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/yup';
import * as yup from 'yup';
import { rules } from '@/lib/yup';

const schema = yup.object({
  // A single value inside min..max on the step grid.
  volume: rules.slider({ min: 0, max: 100, step: 5, label: 'Volume' }),
  // [from, to], inside min..max, at least 10 apart.
  price: rules.range({ min: 0, max: 500, step: 10, minGap: 10, label: 'Price' }),
});

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(schema),
  initialValues: { volume: 40, price: [100, 300] },
});
</script>

<template>
  <form @submit.prevent="handleSubmit((values) => save(values))()">
    <Field.Slider name="volume" :step="5" label="Volume" test-id="volume" />
    <Field.Slider name="price" range :max="500" :step="10" label="Price" test-id="price" />
  </form>
</template>`;

export const SLIDER_DOC = {
  title: 'Slider',
  description:
    'Picks a number, or a range of two numbers, by dragging a thumb or with the keyboard. It follows the right-to-left direction, shows marks and a value label, and validates with rules.slider and rules.range.',
  import: {
    title: 'Import',
    description:
      'The slider is a field like the others: bind it by name in a form, or use v-model.',
  },
  examples: {
    title: 'Examples',
    description: 'The value is a number for one thumb and [from, to] for a range.',
  },
  basic: {
    title: 'Single value',
    description: 'A number. An untouched slider holds its minimum.',
    howToUse: 'Use v-model or name. show-value prints the value above the track.',
  },
  range: {
    title: 'Range',
    description:
      'Two thumbs. The value is an array, and min-steps-between-thumbs keeps them apart.',
    howToUse: 'Pass range, or give an array as the value.',
  },
  marks: {
    title: 'Marks',
    description: 'Ticks under the track, with optional labels.',
    howToUse: 'marks is true (every step, up to 20) or a list of numbers or { value, label }.',
  },
  format: {
    title: 'Formatted value',
    description: 'formatValue shapes the value label and the text screen readers hear.',
    howToUse: 'Use the formatters of @/utils/format for currencies and dates.',
  },
  vertical: {
    title: 'Vertical',
    description: 'Give the slider a height; the thumb moves with the arrow keys too.',
    howToUse: 'orientation="vertical".',
  },
  sizes: {
    title: 'Sizes',
    description: 'Small, default and large share the size scale of the other fields.',
    howToUse: 'size="small" | "default" | "large".',
  },
  states: {
    title: 'Disabled and read only',
    description: 'Read only keeps full contrast so the value stays readable.',
    howToUse: 'disabled dims the field; readonly only blocks changes.',
  },
  commit: {
    title: 'Commit on release',
    description:
      'One event when the user lets go, instead of one per step: save here, not on input.',
    howToUse: 'Listen to @commit.',
  },
  form: {
    title: 'Form and validation',
    description:
      'rules.slider checks one number against min, max and step; rules.range checks both ends and the gap.',
    howToUse: 'Bind by name; messages come from the yup namespace of your locale.',
  },
};
