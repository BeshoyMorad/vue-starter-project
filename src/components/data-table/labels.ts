export interface TableLabels {
  noResultsTitle: string;
  noSearchResults: string;
  noFilterResults: string;
  previous: string;
  next: string;
  rowsPerPage: string;
  errorTitle: string;
  errorDescription: string;
  retry: string;
  /** Spoken names of the numbered pagination buttons. */
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  /** `{page}` is the page number. */
  page: string;
}

export const defaultTableLabels: TableLabels = {
  noResultsTitle: 'No Results Found',
  noSearchResults: 'No data matches your current search.',
  noFilterResults: 'No data matches your current filters.',
  previous: 'Previous',
  next: 'Next',
  rowsPerPage: 'Rows per page:',
  errorTitle: 'Failed to load data',
  errorDescription: 'An error occurred while fetching the data. Please try again.',
  retry: 'Retry',
  firstPage: 'First Page',
  previousPage: 'Previous Page',
  nextPage: 'Next Page',
  lastPage: 'Last Page',
  page: 'Page {page}',
};
