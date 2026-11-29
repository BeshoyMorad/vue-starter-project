export const KIT_DOM = {
  title: 'Kit Wiring',

  description:
    'Toasts, formatters and validation messages work with no setup, in English. One call, setupI18n(), makes them follow the app language. What differs per backend (the table fetcher, the uploader, the API interceptors) is set in main.ts.',

  startup: {
    title: 'Startup registrations',
    description:
      'main.ts awaits setupI18n() (messages, <html lang dir>, dayjs, yup errors, formatter locale, toast titles) and attaches the API interceptors before the app mounts. Leaving setupI18n out does not break anything: the app just stays in English.',
    howToUse:
      'To use another toast library, change show() in src/utils/toast.ts. To change how errors, tokens and offline are handled, edit src/lib/api/interceptors.ts or attach your own with api.interceptors.request.use and api.interceptors.response.use.',
  },

  env: {
    title: 'Environment and query client',
    description:
      'defineEnv(schema, source) validates any source object, and createQueryClient({ keyScope }) builds a client that mixes a scope (the locale, a tenant) into every query key. The app instances live in src/config.',
    howToUse:
      'Create your own schema and call defineEnv with import.meta.env. Pass keyScope only when a value that changes the response is not part of the query key.',
  },

  labels: {
    title: 'Component text',
    description:
      'Components never import an i18n library. Text comes through props with English defaults: single strings are plain props, and larger components take a labels object that is merged over the defaults in a labels.ts file beside the component.',
    howToUse:
      'Pass translated text where you use the component. For tables, useTableLabels() returns the starter translations to pass as :labels. Messages with values use {name} placeholders, for example "You can only upload up to {max} files."',
  },

  registry: {
    title: 'Registry',
    description:
      'starter-kit/registry.json lists every shareable item (a component folder, a composable, a lib folder, a util), its files, the npm packages it imports and the other items it needs. It is generated from the import graph.',
    howToUse:
      'Install items into another project with the kit CLI. kit build --check fails on a shared item that imports app code. Items marked appBound are starter bindings that each project edits for its own backend.',
  },
} as const;

export const KIT_STARTUP_CODE = `// src/main.ts
configureTable({ fetcher: fetchTableData });
configureUpload({ uploader: starterUploader });

await setupI18n();       // src/locales/index.ts: the language, and what the kit shows in it
setupApiInterceptors(api);`;

export const KIT_INTERCEPTORS_CODE = `// Your own behavior, instead of src/lib/api/interceptors.ts
api.interceptors.request.use((config) => {
  config.headers.set('X-Tenant', tenantId());
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) goToLogin();
  return Promise.reject(error);
});`;

export const KIT_ENV_CODE = `// src/config/env.ts
export const config = defineEnv(envSchema, import.meta.env);

// src/config/queryClient.ts
export const queryClient = createQueryClient({
  keyScope: () => i18n.global.locale.value,
});`;

export const KIT_LABELS_CODE = `<script setup lang="ts">
  import { useTableLabels } from '@/composables/useTableLabels';

  const tableLabels = useTableLabels();
</script>

<template>
  <Table :labels="tableLabels" :columns="columns" :value="rows" />

  <Field.FileUpload
    name="attachments"
    :labels="{ remove: t('upload.remove'), maxFiles: t('upload.maxFiles') }"
  />
</template>`;

export const KIT_REGISTRY_CODE = `// registry.json (one item)
{
  "name": "form/file-upload",
  "type": "component",
  "files": ["components/form/file-upload/BaseFileUpload.vue", "..."],
  "dependencies": ["vue"],
  "registryDependencies": ["form/shared", "icon", "utils/labels", "ui/button"],
  "appDependencies": []
}

// install an item, with everything it needs, into another project
node starter-kit/bin/kit.mjs add form/file-upload --to ../my-app

// check that no shared item imports app code
node starter-kit/bin/kit.mjs build --check`;
