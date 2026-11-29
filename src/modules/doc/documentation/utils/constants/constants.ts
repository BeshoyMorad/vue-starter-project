import type { DocSection } from '@/modules/doc/shared/types';
import { UTILS_FORMAT_SECTIONS } from './format';

export const UTILS_DOC = {
  title: 'Utils',
  description:
    'Small, framework-light helper functions that live in src/utils. Before writing any helper, check this page: the golden rule of the project is reuse before you write.',
} as const;

const UTILS_OVERVIEW_SECTION: DocSection = {
  title: 'Overview: what we have and when to use it',
  description:
    'Every util below is a plain function (no component state). Only cn is re-exported from the barrel file src/utils/index.ts, so import everything else from its own file, for example @/utils/toast.',
  items: [
    {
      name: 'cn',
      description: 'Merge Tailwind classes. Use in every component that accepts a class prop.',
    },
    {
      name: 'apiError',
      description:
        'Read backend errors and put them on a form. Use in every mutation / submit handler.',
    },
    {
      name: 'toast',
      description:
        'Success / error / warn / info toasts. Use for feedback that is not a field error.',
    },
    {
      name: 'format',
      description:
        'One folder, one file per category: currency, number, date, duration, file size, list, text. Import from @/utils/format. Never format inline.',
    },
    {
      name: 'clipboard',
      description: 'Copy text, rich text or an image; read text. Never throws.',
    },
    {
      name: 'permissions',
      description: 'can(granted, required): show or hide UI by permission. No store, no setup.',
    },
    { name: 'device', description: 'Stable per-browser device id sent as the device-id header.' },
    {
      name: 'openExternalLink',
      description: 'Open a link safely in a new tab. Only http(s) is allowed.',
    },
    {
      name: 'extractUrlDetails',
      description: 'Read file name / type / date from a stored file URL with a HEAD request.',
    },
    {
      name: 'getDynamicAssets',
      description: 'Resolve images, gifs and sounds in src/assets by a runtime string.',
    },
    {
      name: 'countries',
      description: 'Country list with dial code and flag emoji for phone and country selects.',
    },
  ],
};

const UTILS_CN_SECTION: DocSection = {
  title: 'cn: merge class names',
  description:
    'cn combines clsx (conditional classes) with tailwind-merge (the last conflicting Tailwind class wins). It is the only util exported from @/utils.',
  howToUse:
    'Use it whenever a class can change by prop or state, and whenever a component lets the parent pass a class. Never concatenate class strings by hand. Do not use ml-/mr-/pl-/pr-: use the logical classes (ms-/me-/ps-/pe-) so RTL works.',
  code: `import { cn } from '@/utils';

const props = defineProps<{ active?: boolean; class?: string }>();

// template
// <div :class="cn('rounded-xl border p-4', active && 'border-primary-500', props.class)" />

cn('px-2 py-1', 'px-4');            // 'py-1 px-4'  (conflict resolved)
cn('p-4', false && 'hidden');       // 'p-4'`,
  header: 'cn',
};

const UTILS_API_ERROR_SECTION: DocSection = {
  title: 'apiError: backend errors to UI',
  description:
    'src/utils/apiError.ts is the single place that understands the backend error shape (the ApiErrorResponse interface in src/types/global.d.ts). It reads Axios errors safely and maps them onto vee-validate forms. See the API Contract page for how to change it when the backend shape changes.',
  howToUse:
    'In a form mutation call applyApiErrorToForm in onError. For a non-form action (a toggle, a delete) read the message with getApiErrorMessage and show it with the error toast. Do not write try/catch blocks that build messages by hand.',
  items: [
    {
      name: 'getApiError(err)',
      description:
        'Returns the raw ApiErrorResponse body, or undefined if err is not an Axios error.',
    },
    {
      name: 'getApiErrorMessage(err, fallback?)',
      description: 'Best human message: response.message, then Error.message, then the fallback.',
    },
    {
      name: 'getApiFieldErrors(err)',
      description:
        'Flattens response.errors into { "wallets[0].address": "msg" } paths that vee-validate understands. Returns undefined when there are none.',
    },
    {
      name: 'applyApiErrorToForm(err, setErrors, fallbackField?)',
      description:
        'Sets field errors on the form. If the backend sent only a general message, shows it under fallbackField.',
    },
  ],
  codeArr: [
    {
      header: 'form mutation',
      code: `import { applyApiErrorToForm } from '@/utils/apiError';

useMutation({
  mutationFn: ({ values }) => authServices.login(values),
  onError: (error, variables) => {
    // field errors -> inputs, general message -> password field
    applyApiErrorToForm(error, variables.ctx.setErrors, 'password');
  },
});`,
    },
    {
      header: 'non-form action',
      code: `import { getApiErrorMessage } from '@/utils/apiError';
import { error as errorToast } from '@/utils/toast';

onError: (err) => errorToast(getApiErrorMessage(err, 'Could not delete user')),`,
    },
  ],
};

const UTILS_TOAST_SECTION: DocSection = {
  title: 'toast: user feedback',
  description:
    'Works with no setup: success(body), error(body), warn(body), info(title, body, action), notify(variant, options). It renders the project CustomToast through vue-sonner; to use another toast library, change the one show() function in src/utils/toast.ts. setToastLabels translates the default titles (setupI18n does it for you).',
  howToUse:
    'Use success after a mutation succeeds (the response message is usually the best body). Use error for failures that are not shown on a field. Pass an action to info() to make the toast clickable. Rename the import when you use several: import { success as successToast }.',
  code: `import { success, error, warn, info } from '@/utils/toast';

success('User created');
error('Could not reach the server');
warn('Your session expires soon');
info('New version', 'Click to reload', () => window.location.reload());`,
  header: 'toast',
};

const UTILS_PERMISSIONS_SECTION: DocSection = {
  title: 'permissions: can',
  description:
    'can(granted, required, mode) answers whether the user may do something. granted is the user permission list as resource.action strings; turn the backend shape into that list once, where you keep the user. No permissions means no access.',
  howToUse:
    'Hide or disable controls with v-if, and guard the route too: hiding a button is not authorization. Type the list as a union of names to have misspelt names rejected at compile time.',
  code: `import { can } from '@/utils/permissions';

const permissions = computed(() => auth.user?.permissions);  // ['users.list', 'users.create']

can(permissions.value, 'users.create');                       // one
can(permissions.value, ['users.edit', 'users.delete']);       // any of them
can(permissions.value, ['users.edit', 'users.delete'], 'all'); // all of them

// <Button v-if="can(permissions, 'users.create')">Add</Button>`,
  header: 'permissions',
};

const UTILS_SMALL_SECTIONS: DocSection[] = [
  {
    title: 'clipboard',
    description:
      'copyToClipboard(content) copies text, or { text, html, image } as one item (apps paste the richest format they understand). It resolves to true or false and never throws: the browser can refuse (permission, http page, no user gesture). On pages without the clipboard API it falls back to the old copy for text. readClipboardText() returns the text, or null when reading is not allowed. Nothing is shown: the caller decides.',
    howToUse:
      'Show feedback only when it returns true. For a ready-made copy button use the CopyText component.',
    code: `import { copyToClipboard, readClipboardText } from '@/utils/clipboard';

if (await copyToClipboard(user.id)) success(t('common.copied'));
await copyToClipboard({ text: 'Plain', html: '<b>Rich</b>' });
await copyToClipboard({ image: pngBlob });
const pasted = await readClipboardText();   // null when not allowed`,
    header: 'clipboard',
  },
  {
    title: 'device: getDeviceId',
    description:
      'Returns a UUID stored in localStorage under device_id, creating it on first call. The API client (src/lib/api/client.ts) sends it on every request as the device-id header.',
    howToUse:
      'You normally never call it: the client does. Call it only when you build a request outside the shared api instance and the backend needs the same device id.',
    code: `import { getDeviceId } from '@/utils/device';

const deviceId = getDeviceId(); // same value on every call in this browser`,
    header: 'device',
  },
  {
    title: 'openExternalLink and isSafeUrl',
    description:
      'openExternalLink(url) opens a new tab with noopener,noreferrer. Only http and https are accepted; a bare "example.com" becomes https://example.com; javascript: and data: links are ignored. isSafeUrl(url) returns the same check as a boolean.',
    howToUse:
      'Use for every link that comes from the backend or the user. Never call window.open with raw data. Use isSafeUrl to decide whether to render a link at all.',
    code: `import { openExternalLink, isSafeUrl } from '@/utils/openExternalLink';

<Button @click="openExternalLink(project.website)">Visit</Button>

isSafeUrl('javascript:alert(1)'); // false
isSafeUrl('example.com');         // true`,
    header: 'openExternalLink',
  },
  {
    title: 'extractUrlDetails',
    description:
      'Sends a HEAD request to a stored file URL and returns { url, filename, extension, uploadedAt } from the x-amz-meta-filename, Content-Type and Last-Modified headers. On any error it returns "Unknown" values instead of throwing.',
    howToUse:
      'Use to show a file name and date for an existing server file in an edit form (for example the fileName of createMediaValueList). It is part of this app\'s S3 backend (next to lib/api/upload.ts), not of the kit: the storage bucket must allow CORS HEAD and expose these headers, or you get "Unknown".',
    code: `import { extractUrlDetails } from '@/lib/api/extractUrlDetails';

const details = await extractUrlDetails(document.url);
// { url, filename: 'contract.pdf', extension: 'pdf', uploadedAt: '12 Mar, 2026' }`,
    header: 'extractUrlDetails',
  },
  {
    title: 'getDynamicAssets',
    description:
      'Vite cannot bundle an image whose path is only known at runtime. These helpers use import.meta.glob over src/assets/images, gifs and sounds and return the built URL: getImagePath(path), getGifPath(name), getSoundPath(name) (returns an Audio).',
    howToUse:
      'Use when the file name comes from data (an empty-state image name passed as a prop). For a fixed image, import it directly. Paths are relative to the folder: getImagePath("add-coin.png").',
    code: `import { getImagePath, getGifPath, getSoundPath } from '@/utils/getDynamicAssets';

const src = getImagePath('add-coin.png');      // src/assets/images/add-coin.png
const gif = getGifPath('loading');             // src/assets/gifs/loading.gif
getSoundPath('notify').play();                 // src/assets/sounds/notify.wav`,
    header: 'getDynamicAssets',
  },
  {
    title: 'countries',
    description:
      'Built once at module load from libphonenumber-js: allCountries (sorted CountryOption[] with code, name, dialCode, flag) and countryCodeToFlag(code) which builds the flag emoji from the ISO code.',
    howToUse:
      'Use for country and dial-code selects. The Field.Phone component already uses it, so you rarely need it directly. Names are English only.',
    code: `import { allCountries, countryCodeToFlag } from '@/utils/countries';

countryCodeToFlag('EG'); // flag emoji
allCountries.find((c) => c.code === 'EG')?.dialCode; // '20'`,
    header: 'countries',
  },
];

export const UTILS_SECTIONS: readonly DocSection[] = [
  UTILS_OVERVIEW_SECTION,
  UTILS_CN_SECTION,
  UTILS_API_ERROR_SECTION,
  UTILS_TOAST_SECTION,
  UTILS_PERMISSIONS_SECTION,
  ...UTILS_FORMAT_SECTIONS,
  ...UTILS_SMALL_SECTIONS,
];
