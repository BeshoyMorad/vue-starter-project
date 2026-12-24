---
paths:
  - "**/*.vue"
  - "**/schemas/**/*.ts"
  - "src/components/form/**"
---

# Kit forms

- Forms use **vee-validate with yup**: `useForm({ validationSchema: toTypedSchema(schema) })`, with `useForm` from `vee-validate` and `toTypedSchema` from `@vee-validate/yup`. Derive the form type from the schema (`yup.InferType<typeof schema>`); do not hand-write it again.
- Fields are `Field.*` from `@/components/form`: `Text`, `Textarea`, `TextareaWithMedia`, `Number`, `Password`, `Otp`, `Switch`, `Checkbox`, `CheckboxGroup`, `Radio`, `RadioGroup`, `Select`, `InfiniteScrollSelect`, `DatePicker`, `Phone`, `TagsInput`, `Color`, `Slider`, `EmojiPicker`, `ImageUpload`, `FileUpload`, `Editor`. Never a raw `<input>` or `<select>`.
- Bind submitted fields by `name` (`<Field.Text name="email" label="Email" />`): the form owns the value and the field shows its error. Label, hint and `required` are props; no custom `<label>`, hint or error markup.
- `v-model` is for two cases: search and filter inputs outside the form (no `name`), and a form field whose value the component must read or change (it then has both `name` and `v-model`, kept in sync). To only read a field, prefer `useFieldValue('name')` or `values` from `useForm`.
- An untouched field holds what it shows: `false` for `Checkbox` and `Switch`, `[]` for `CheckboxGroup`, `TagsInput` and `FileUpload`. `useForm({ initialValues })` wins over these.
- Rules come from `rules` in `@/lib/yup`: `text`, `email`, `url`, `phone`, `password`, `confirmPassword`, `otp`, `number`, `positiveNumber`, `percentage`, `price`, `date`, `accepted`, `oneOf`, `list`, `color`, `media`, `slider`, `range`. Each takes `{ required?, label?, message? }` (`required` defaults to `true`; `label` is the field name in messages). Do not hard-code messages in `.required()`.
- Call `setupYupLocale()` from `@/lib/yup` once at startup: without it yup's own checks keep yup's wording ("is a required field") next to the kit's. Pass a translator, `setupYupLocale(t)`, to translate them; keys are those of `defaultYupMessages`.
- Show a failed submit with `useApiErrorState({ setErrors, fallbackField })` from `@/composables` and pass its `handleApiError` as the mutation's `onError`: backend field errors go on the fields, a message that names no field goes to `fallbackField`, to the `errorMessage` alert, or to a toast (`display`). `applyApiErrorToForm(error, setErrors, 'field')` from `@/utils/apiError` is the lower-level call for a mutation hook that receives `setErrors` in its variables.
- Multi-step forms: `useMultiStepForm` with `MultiStepForm` from `@/components/form`.
