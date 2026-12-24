export const CONFIRM_SWITCH_IMPORT_CODE = `import { ConfirmSwitch } from '@/components';
`;

export const CONFIRM_SWITCH_BASIC_CODE = `<ConfirmSwitch v-model="enabled" label="Notifications" test-id="notifications" />`;

export const CONFIRM_SWITCH_ASYNC_CODE = `<!-- The switch changes only when confirmAction resolves. -->
<ConfirmSwitch
  v-model="active"
  label="Account active"
  test-id="account"
  :confirm-action="(next) => api.setActive(next)"
  @error="(e) => notifyError(e)"
/>`;

export const CONFIRM_SWITCH_TEXT_CODE = `<ConfirmSwitch
  v-model="published"
  label="Published"
  test-id="published"
  :confirm-on="{ title: 'Publish this page?', description: 'Visitors will see it.', confirmLabel: 'Publish' }"
  :confirm-off="{
    title: 'Unpublish this page?',
    description: 'It will disappear from the site.',
    confirmLabel: 'Unpublish',
    confirmVariant: 'danger',
  }"
/>`;

export const CONFIRM_SWITCH_DOC = {
  title: 'Confirm Switch',
  description:
    'A switch that asks before it changes. Clicking opens a confirm dialog; the switch takes the new value only when the user confirms and the optional action succeeds. Cancel, Esc or a failed action leave it as it was.',
  import: { title: 'Import', description: 'It is built on Switch and ConfirmDialog.' },
  examples: {
    title: 'Examples',
    description: 'v-model holds the value; the events say what happened.',
  },
  basic: {
    title: 'Basic',
    description: 'Default texts, no action: confirming flips the switch.',
    howToUse: 'v-model plus a label. Listen to @confirm and @cancel.',
  },
  async: {
    title: 'With an action',
    description:
      'The dialog stays busy while the action runs. A rejected action keeps the value and emits error.',
    howToUse: 'confirm-action receives the value the switch is going to take.',
  },
  text: {
    title: 'Different texts for on and off',
    description: 'Each direction has its own title, description, buttons and button colour.',
    howToUse: 'confirm-on and confirm-off take a ConfirmSwitchDialog.',
  },
};
