export const BUTTON_IMPORT_CODE = `import { Button } from '@/components';`;

export const BUTTON_VARIANTS = [
  {
    variant: 'default',
    nameKey: 'button.variants.default.name',
    descriptionKey: 'button.variants.default.description',
    code: `<Button variant="default">
  Default
</Button>`,
  },
  {
    variant: 'danger',
    nameKey: 'button.variants.danger.name',
    descriptionKey: 'button.variants.danger.description',
    code: `<Button variant="danger">
  Danger
</Button>`,
  },
  {
    variant: 'success',
    nameKey: 'button.variants.success.name',
    descriptionKey: 'button.variants.success.description',
    code: `<Button variant="success">
  Success
</Button>`,
  },
  {
    variant: 'warning',
    nameKey: 'button.variants.warning.name',
    descriptionKey: 'button.variants.warning.description',
    code: `<Button variant="warning">
  Warning
</Button>`,
  },
] as const;

export const BUTTON_KINDS = [
  {
    kind: 'fill',
    nameKey: 'button.kinds.fill.name',
    descriptionKey: 'button.kinds.fill.description',
  },
  {
    kind: 'outline',
    nameKey: 'button.kinds.outline.name',
    descriptionKey: 'button.kinds.outline.description',
  },
  {
    kind: 'ghost',
    nameKey: 'button.kinds.ghost.name',
    descriptionKey: 'button.kinds.ghost.description',
  },
  {
    kind: 'link',
    nameKey: 'button.kinds.link.name',
    descriptionKey: 'button.kinds.link.description',
  },
] as const;
