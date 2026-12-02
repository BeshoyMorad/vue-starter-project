import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { TableLabels } from '@/components/data-table/labels';

/** The starter's translated table text. Pass it to `Table` and `InfiniteScrollTable` as `labels`. */
export function useTableLabels() {
  const { t } = useI18n();

  return computed<TableLabels>(() => ({
    noResultsTitle: t('common.noResultsTitle'),
    noSearchResults: t('common.noSearchResults'),
    noFilterResults: t('common.noFilterResults'),
    previous: t('common.previous'),
    next: t('common.next'),
    rowsPerPage: t('common.rowsPerPage'),
    errorTitle: t('common.loadFailedTitle'),
    errorDescription: t('common.loadFailedDescription'),
    retry: t('common.retry'),
    firstPage: t('common.firstPage'),
    previousPage: t('common.previousPage'),
    nextPage: t('common.nextPage'),
    lastPage: t('common.lastPage'),
    // Kept as a template: the table fills in the number for each button.
    page: t('common.pageNumber', { page: '{page}' }),
  }));
}
