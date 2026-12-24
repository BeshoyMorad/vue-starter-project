import type { DocPageContent, DocSection } from '@/modules/doc/shared/types';

const OVERVIEW_ITEMS = [
  {
    name: 'useDataTable / useDataInfiniteScroll',
    description:
      'Server lists. See the useDataTable, useDataTable Deep Dive and useInfiniteScroll pages.',
  },
  {
    name: 'useTableState',
    description: 'Search, filters, sort and paging state under the two above.',
  },
  {
    name: 'useUploadImage / useFormMedia',
    description: 'Presigned uploads and form media. See their pages.',
  },
  {
    name: 'useMultiStepForm',
    description:
      'Wizard forms with per-step validation and persistence. It lives with MultiStepForm: import it from @/components/form. See Forms > Multi Step Form.',
  },
  { name: 'useDarkTheme', description: 'Theme choice with device fallback. See its page.' },
  { name: 'useDialog', description: 'Open / close boolean for dialogs.' },
  { name: 'useAuthRedirect', description: 'Remember the page to return to after login.' },
  {
    name: 'useApiErrorState',
    description: 'One handler for a failed request: alert message, toast or form field errors.',
  },
  { name: 'useNetwork', description: 'Connection state with onOffline and onOnline hooks.' },
  { name: 'useVirtualScroll', description: 'Render only the visible rows of a very long list.' },
] as const;

const DIALOG_CODE = `import { useDialog } from '@/composables';

const { isOpen, openDialog, closeDialog, toggleDialog } = useDialog();      // useDialog(true) = open at start

// <Button @click="openDialog">Add</Button>
// <CreateDialog v-if="isOpen" v-model:open="isOpen" />
// v-if on the dialog makes its form composable start fresh every time it opens.
// Use it for any dialog flag. The helper module already calls it as useDialog.`;

const AUTH_CODE = `import { useAuthRedirect } from '@/composables';

const { saveRedirectUrl, handleRedirect } = useAuthRedirect();

// before sending a guest to login (auth guard)
saveRedirectUrl(to.fullPath);

// after a successful login (useLoginMutation)
handleRedirect();                        // goes to the saved url, or to the dashboard
handleRedirect(paths.dashboard.starter); // other fallback route name
// the url is kept in sessionStorage, so it survives a reload on the login page`;

const NETWORK_CODE = `import { useNetwork } from '@/composables';
import { handleOffline, handleOnline } from '@/router/offline';

// called once in App.vue: connection state plus your own reaction
const { isOnline, initListeners } = useNetwork({
  onOffline: () => handleOffline(),   // the starter shows the no-internet page; use a toast or a banner instead if you prefer
  onOnline: handleOnline,             // the starter goes back to the page in ?redirect=
});
initListeners();                      // adds online / offline listeners

// on the no-internet page
import { tryAgain } from '@/router/offline';

// useNetwork itself only keeps isOnline and calls your callbacks. The no-internet page flow
// lives in src/router/offline.ts, which is yours to edit or delete.`;

const API_ERROR_CODE = `import { useApiErrorState } from '@/composables';

const { setErrors, handleSubmit } = useForm({ validationSchema: schema });
const { errorMessage, handleApiError, clearError } = useApiErrorState({
  setErrors,                       // vee-validate: field errors go on the fields
  fallbackField: 'email',          // a message with no field ("Wrong password") goes here
});

const login = handleSubmit((values) => mutate(values, { onError: handleApiError }));
// <Alert v-if="errorMessage">{{ errorMessage }}</Alert>

// 1. a cancelled request is ignored
// 2. backend field errors the form shows -> on those fields (and the first one is focused)
// 3. anything else is a message: display 'alert' (errorMessage), 'toast', or 'field' (fallbackField)
handleApiError(err, { display: 'toast' });          // per call
handleApiError(err, 'Could not save the user');     // a string is the fallback message

// Options: fields | schema (which fields the form shows), statusMessages ({ 403: '...' }),
// fallbackMessage, focus, onFieldErrors, onMessage, ignoreCancelled.
// Also returns fieldErrors, status, hasError. Pure version for other uses: resolveApiError(err).`;

const VIRTUAL_CODE = `const container = ref<HTMLElement | null>(null);

const { visibleItems, totalHeight, offsetTop } = useVirtualScroll({
  containerRef: container,
  items: () => rows.value,        // ref or getter
  itemHeight: 48,                 // px, fixed height rows (number, ref or getter)
  overscan: 5,                    // extra rows above and below, default 5
  enabled: () => rows.value.length > 100,   // false renders all items
});

// <div ref="container" class="h-96 overflow-auto">
//   <div :style="{ height: totalHeight + 'px', position: 'relative' }">
//     <div :style="{ transform: 'translateY(' + offsetTop + 'px)' }">
//       <Row v-for="r in visibleItems" :key="r.id" :row="r" />
// Also returns scrollTop, containerHeight, startIndex, endIndex, totalItems.
// Rows must have the same height. For server lists prefer useDataInfiniteScroll.`;

const INFINITE_CODE = `// Same options and return shape as useDataTable, but pages are appended
const { data, isLoading, isFetchingNextPage, hasMore, fetchNextPage, search, setFilters } =
  useDataInfiniteScroll<Asset, { networkId?: number }>({
    queryKey: queryKeys.assets.allAssets.queryKey,
    endpoint: apiRoute('assets.all'),
  });
// <InfiniteScrollTable :value="data" :has-more="hasMore" :is-fetching-next-page="isFetchingNextPage"
//   @load-more="fetchNextPage" />
// Use it for selection lists, dropdown data and mobile feeds; use useDataTable for pages with page numbers.`;

const MULTI_CODE = `import { useMultiStepForm } from '@/components/form';

const { form, currentStep, isFirstStep, isLastStep, progress, next, back, goTo,
        submit, handleApiError, clearStorage } = useMultiStepForm(options);

await next();                                   // validates the current step only
await submit(async (values) => { await mutateAsync(values); });
handleApiError(err, 'email');                   // applyApiErrorToForm + jump to the step that has the error`;

const SECTIONS: readonly DocSection[] = [
  {
    title: 'All composables at a glance',
    description:
      'Everything in src/composables. The barrel @/composables exports all of them except useTableState, which you import from its own file. Permission checks are a util: can() from @/utils/permissions. Search here before you write a new one.',
    items: OVERVIEW_ITEMS,
  },
  {
    title: 'useDialog',
    description: 'A boolean plus open, close and toggle.',
    code: DIALOG_CODE,
    header: 'useDialog',
  },
  {
    title: 'useAuthRedirect',
    description: 'Return the user to where they were after login.',
    code: AUTH_CODE,
    header: 'useAuthRedirect',
  },
  {
    title: 'useApiErrorState',
    description:
      'One place to handle a backend error: field errors on the form, a message in an alert, or a toast.',
    code: API_ERROR_CODE,
    header: 'useApiErrorState',
  },
  {
    title: 'useNetwork',
    description: 'Connection state, with the offline reaction left to you.',
    code: NETWORK_CODE,
    header: 'useNetwork',
  },
  {
    title: 'useVirtualScroll',
    description: 'Windowing for long lists.',
    code: VIRTUAL_CODE,
    header: 'useVirtualScroll',
  },
  {
    title: 'useDataInfiniteScroll',
    description: 'Infinite lists with the same API as useDataTable.',
    code: INFINITE_CODE,
    header: 'useDataInfiniteScroll',
  },
  {
    title: 'useMultiStepForm',
    description: 'Wizard forms. Full guide in Forms > Multi Step Form.',
    code: MULTI_CODE,
    header: 'useMultiStepForm',
  },
];

export const DOC_CONTENT: DocPageContent = {
  title: 'App Composables',
  description:
    'The smaller composables of the starter: what each one does, when to use it, and the shortest correct example.',
  sections: SECTIONS,
};
