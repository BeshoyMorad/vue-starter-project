import type { DocSection } from '@/modules/doc/shared/types';
import { FORM_WORKFLOW_BUILD_SECTIONS } from './build';

export const FORM_WORKFLOW_DOC = {
  title: 'Building Forms',
  description:
    'The standard recipe for a form: yup schema, a form composable (useForm + mutation), a thin template made of Field components, and server errors mapped back to fields with apiError. Reference implementation: src/modules/helper (CustomTokenForm) and src/modules/auth (login).',
} as const;

const FILES_CODE = `src/modules/<feature>/
  schemas/<name>.schema.ts         yup schema + InferType form type
  mutations/useCreateXMutation.ts  useMutation + invalidate + success toast
  composables/useXForm.ts          useForm + submit + upload + error handling
  components/XForm.vue             template only: Field.* + buttons
  services/index.ts                the request (see Services page)
  types.ts                         request payload interface`;

const FLOW_CODE = `User submits
  -> handleSubmit validates with the yup schema (errors appear under fields)
  -> (optional) uploadFormMedia uploads new files, extractMediaPayload builds ids
  -> build the payload (map form values to what the API expects)
  -> mutateAsync(payload)            service -> api
       success: invalidate list, success toast, options.onSuccess() closes the dialog
       failure: applyApiErrorToForm(err, setErrors)  -> field errors + general message`;

const SHARED_RULES_ITEMS = [
  {
    name: 'Options (every rule)',
    description:
      '{ required?: boolean (default true), label?: string, message?: string }. required: false lets the field be empty and checks it only when filled. label names the field in every message. message replaces the text of the rule own check.',
  },
  { name: 'rules.text({ min, max })', description: 'Trimmed text with optional length limits.' },
  { name: 'rules.email() / rules.url()', description: 'Email address / absolute http(s) url.' },
  { name: 'rules.phone()', description: 'Valid international number, as Field.Phone gives it.' },
  {
    name: 'rules.password({ min }) / rules.confirmPassword({ field })',
    description: 'Strong password (min 8, upper, lower, digit, symbol) / equals another field.',
  },
  { name: 'rules.otp({ length })', description: 'A code of length digits (default 6).' },
  {
    name: 'rules.number({ min, max, integer }) / positiveNumber() / percentage() / price({ decimals })',
    description: 'Numbers: any range, zero or more, 0 to 100, money with at most 2 decimals.',
  },
  {
    name: 'rules.date({ min, max, future, past })',
    description: 'A date in a range or relative to now.',
  },
  { name: 'rules.accepted()', description: 'A checkbox that must be ticked (terms, consent).' },
  {
    name: 'rules.oneOf(values) / rules.list({ min, max })',
    description: 'Select / radio value; checkbox group, tags, multi-select.',
  },
  { name: 'rules.color()', description: 'A hex color, as Field.Color gives it.' },
  {
    name: 'rules.media()',
    description:
      'Field.ImageUpload / Field.FileUpload: passes when there is a new file, a mediaId, or an existing url that was not removed. { required: false } allows none.',
  },
] as const;

const SCHEMA_CODE = `// src/modules/assets/schemas/custom-token.schema.ts
import * as yup from 'yup';
import { rules } from '@/lib/yup';   // shared rules

export const customTokenSchema = yup.object({
  logo: rules.media({ required: false }),
  networkId: yup.number().typeError('Network is required').required().label('Network'),
  contractAddress: yup.string().trim().required().label('Contract address'),
  name: yup.string().trim().required().label('Token name'),
  symbol: yup.string().trim().required().max(10).label('Token symbol'),
  decimals: yup.number().integer().min(0).max(18).required().label('Token decimal'),
  supportPhone: rules.phone({ required: false, label: 'Support phone' }),
});

// the ONLY form type: never hand-write a second copy
export type CustomTokenFormValues = yup.InferType<typeof customTokenSchema>;`;

export const FORM_WORKFLOW_SECTIONS: readonly DocSection[] = [
  {
    title: 'The files of a form',
    description:
      'Keep each concern in its own file. The template never calls the API and the composable never renders anything.',
    code: FILES_CODE,
    header: 'structure',
  },
  {
    title: 'The submit flow',
    description: 'What happens from click to closed dialog.',
    code: FLOW_CODE,
    header: 'flow',
  },
  {
    title: 'Step 1: the schema',
    description:
      'Schemas live in modules/<feature>/schemas/<name>.schema.ts. Export the schema and a form type derived from it. Compose shared rules from @/lib/yup first, then add field specific rules.',
    code: SCHEMA_CODE,
    header: 'schema',
  },
  {
    title: 'Shared yup methods',
    description:
      'Exported from @/lib/yup. Always check this list before writing a regex or a custom test.',
    items: SHARED_RULES_ITEMS,
  },
  ...FORM_WORKFLOW_BUILD_SECTIONS,
];
