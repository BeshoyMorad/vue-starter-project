import i18n from '@/locales';
import { createQueryClient, errorStatus } from '@/lib/queryClient';
import { getApiErrorMessage } from '@/utils/apiError';
import { error as toastError } from '@/utils/toast';

// Statuses the API interceptors already handle (log out, refresh, error pages): no toast on top.
const HANDLED_BY_INTERCEPTORS = new Set([401, 403, 419, 500]);

// The app's shared client.
// - The locale is part of every key, so each language keeps its own cache entry and switching
//   back to a fetched locale reuses that response instead of refetching.
// - A failed mutation without its own `onError` shows the API message as an error toast.
export const queryClient = createQueryClient({
  keyScope: () => i18n.global.locale.value,
  onMutationError: (error) => {
    if (HANDLED_BY_INTERCEPTORS.has(errorStatus(error) ?? 0)) return;
    toastError(getApiErrorMessage(error));
  },
});
