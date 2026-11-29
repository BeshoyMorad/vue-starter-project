import { describe, it, expect, beforeAll, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import type { ColumnDef } from '@tanstack/vue-table';
import i18n, { loadLocaleMessages } from '@/locales';
import { TEST_IDS } from '@/constants/testIds';
import { resolvePagination, type TableContract, type TablePagination } from '@/lib/table';
import { useDataTable } from '@/composables/useDataTable';
import { fetchFetcher, nextEndpoint, serve, lastUrl, waitFor } from '@/tests/composableHarness';
import { findByTestId, mountWithProviders } from '@/tests/setup';
import Table from './Table.vue';

interface Row {
  id: number;
  name: string;
}

const columns: ColumnDef<Row, unknown>[] = [{ accessorKey: 'name', header: 'Name' }];
const rows: Row[] = [{ id: 1, name: 'Ann' }];
const ids = TEST_IDS.table.pagination;

const mountTable = (props: Record<string, unknown>) =>
  mountWithProviders(Table as never, {
    props: { columns, value: rows, ...props },
    global: { plugins: [i18n] },
  });

const isDisabled = (wrapper: ReturnType<typeof mountTable>, testId: string) =>
  findByTestId(wrapper, testId).attributes('disabled') !== undefined;

beforeAll(async () => {
  await loadLocaleMessages('en');
  (i18n.global.locale as { value: string }).value = 'en';
});

describe('Table pagination labels', () => {
  const cursorPagination: TablePagination = {
    kind: 'cursor',
    hasNext: true,
    hasPrev: true,
    nextCursor: 'n',
    prevCursor: 'p',
    page: 1,
    limit: 25,
  };

  it('uses English text without labels', () => {
    const wrapper = mountTable({ pagination: cursorPagination });
    expect(wrapper.text()).toContain('Previous');
    expect(wrapper.text()).toContain('Next');
    expect(wrapper.text()).toContain('Rows per page:');
  });

  it('uses the given labels', () => {
    const wrapper = mountTable({
      pagination: cursorPagination,
      labels: { previous: 'السابق', next: 'التالي', rowsPerPage: 'الصفوف:' },
    });
    expect(wrapper.text()).toContain('السابق');
    expect(wrapper.text()).toContain('التالي');
    expect(wrapper.text()).toContain('الصفوف:');
    expect(wrapper.text()).not.toContain('Previous');
  });
});

describe('Table pagination from normalized pagination', () => {
  const cursorPagination: TablePagination = {
    kind: 'cursor',
    hasNext: true,
    hasPrev: false,
    nextCursor: 'n',
    prevCursor: null,
    page: 1,
    limit: 25,
  };

  it('shows previous and next for cursor pagination and emits next', async () => {
    const wrapper = mountTable({ pagination: cursorPagination });

    expect(isDisabled(wrapper, ids.previous)).toBe(true);
    expect(isDisabled(wrapper, ids.next)).toBe(false);

    await findByTestId(wrapper, ids.next).trigger('click');

    expect(wrapper.emitted('next')).toHaveLength(1);
  });

  it('shows the page size from the pagination', () => {
    const wrapper = mountTable({ pagination: { ...cursorPagination, limit: 25 } });

    expect(findByTestId(wrapper, ids.limit).text()).toContain('25');
  });

  it('keeps only the rows-per-page menu when there is one page', () => {
    const wrapper = mountTable({
      pagination: resolvePagination(
        { total: 3 },
        { kind: 'offset', page: 1, limit: 10, itemCount: 3 }
      ),
    });

    expect(findByTestId(wrapper, ids.next).exists()).toBe(false);
    expect(wrapper.findAll('button[aria-label]').length).toBe(0);
    expect(findByTestId(wrapper, ids.limit).text()).toContain('10');
  });

  it('shows numbered pages when the backend reports only totalPages', () => {
    const wrapper = mountTable({
      pagination: resolvePagination(
        { totalPages: 4 },
        { kind: 'offset', page: 2, limit: 10, itemCount: 10 }
      ),
    });
    const pages = wrapper.findAll('[data-slot="pagination-item"]').map((item) => item.text());

    expect(pages).toEqual(['1', '2', '3', '4']);
  });

  it('shows previous and next for an offset backend that reports no total', async () => {
    const wrapper = mountTable({
      pagination: resolvePagination({}, { kind: 'offset', page: 2, limit: 10, itemCount: 10 }),
    });

    expect(isDisabled(wrapper, ids.next)).toBe(false);
    expect(isDisabled(wrapper, ids.previous)).toBe(false);
    await findByTestId(wrapper, ids.next).trigger('click');
    expect(wrapper.emitted('next')).toHaveLength(1);
  });

  it('disables next on a short last page when the backend reports no total', () => {
    const wrapper = mountTable({
      pagination: resolvePagination({}, { kind: 'offset', page: 3, limit: 10, itemCount: 4 }),
    });

    expect(isDisabled(wrapper, ids.next)).toBe(true);
  });
});

// A backend that shares nothing with the starter: `size` and `after` instead of `limit` and
// `cursor`, `{ rows, next, prev }` instead of `{ data, meta }`, and no meta object at all.
describe('Table with a foreign backend contract', () => {
  interface Foreign {
    rows: Row[];
    next: string | null;
    prev: string | null;
  }

  const foreignContract: TableContract = {
    toParams: (state) => ({
      size: state.limit,
      after: state.cursor ?? undefined,
      q: state.search,
    }),
    fromResponse: <TItem>(raw: unknown) => {
      const body = raw as Foreign;
      return {
        items: body.rows as unknown as TItem[],
        pagination: { nextCursor: body.next, prevCursor: body.prev, limit: 5 },
        payload: body,
      };
    },
  };

  const foreignResponse = (url: URL): Foreign =>
    url.searchParams.get('after') === 'c2'
      ? { rows: [{ id: 2, name: 'Bob' }], next: null, prev: 'c1' }
      : { rows: [{ id: 1, name: 'Ann' }], next: 'c2', prev: null };

  it('renders rows and pagination, pages with its own params, and never sends limit or page', async () => {
    const endpoint = nextEndpoint();
    const urls = serve(endpoint, foreignResponse);

    const Harness = defineComponent({
      setup() {
        const table = useDataTable<Row>({
          endpoint,
          queryKey: [endpoint],
          fetcher: fetchFetcher,
          contract: foreignContract,
          paginationType: 'cursor',
          limit: 5,
        });
        return () =>
          h(Table as never, {
            columns,
            value: table.data.value,
            pagination: table.pagination.value,
            onNext: table.goToNext,
            onPrev: table.goToPrev,
          });
      },
    });
    const wrapper = mountWithProviders(Harness, { global: { plugins: [i18n] } });

    await waitFor(() => expect(wrapper.text()).toContain('Ann'));
    const first = lastUrl(urls).searchParams;
    expect(first.get('size')).toBe('5');
    expect(first.has('limit')).toBe(false);
    expect(first.has('page')).toBe(false);
    expect(isDisabled(wrapper, ids.next)).toBe(false);
    expect(isDisabled(wrapper, ids.previous)).toBe(true);
    expect(findByTestId(wrapper, ids.limit).text()).toContain('5');

    await findByTestId(wrapper, ids.next).trigger('click');

    await waitFor(() => expect(wrapper.text()).toContain('Bob'));
    expect(lastUrl(urls).searchParams.get('after')).toBe('c2');
    expect(isDisabled(wrapper, ids.next)).toBe(true);
    expect(isDisabled(wrapper, ids.previous)).toBe(false);
  });
});

describe('Table error state', () => {
  it('shows English error text and the retry action', async () => {
    const errorAction = vi.fn();
    const wrapper = mountTable({ isError: true, errorAction });

    expect(wrapper.text()).toContain('Failed to load data');
    await findByTestId(wrapper, TEST_IDS.table.retry).trigger('click');
    expect(errorAction).toHaveBeenCalledOnce();
  });

  it('uses the given error labels', () => {
    const wrapper = mountTable({
      isError: true,
      errorAction: () => {},
      labels: { errorTitle: 'تعذر التحميل', errorDescription: 'حاول مجددا', retry: 'إعادة' },
    });

    expect(wrapper.text()).toContain('تعذر التحميل');
    expect(wrapper.text()).toContain('حاول مجددا');
    expect(findByTestId(wrapper, TEST_IDS.table.retry).text()).toBe('إعادة');
  });
});

describe('Table numbered pagination names', () => {
  const offsetPagination = resolvePagination(
    { total: 30 },
    { kind: 'offset', page: 1, limit: 10, itemCount: 10 }
  );
  const names = (wrapper: ReturnType<typeof mountTable>) =>
    wrapper.findAll('button[aria-label]').map((button) => button.attributes('aria-label'));

  it('are English by default, the same as reka-ui writes them', () => {
    const labels = names(mountTable({ pagination: offsetPagination }));

    expect(labels).toEqual(
      expect.arrayContaining([
        'First Page',
        'Previous Page',
        'Page 1',
        'Page 2',
        'Next Page',
        'Last Page',
      ])
    );
  });

  it('use the given labels', () => {
    const labels = names(
      mountTable({
        pagination: offsetPagination,
        labels: {
          firstPage: 'الأولى',
          previousPage: 'السابقة',
          nextPage: 'التالية',
          lastPage: 'الأخيرة',
          page: 'صفحة {page}',
        },
      })
    );

    expect(labels).toEqual(
      expect.arrayContaining(['الأولى', 'السابقة', 'صفحة 1', 'صفحة 2', 'التالية', 'الأخيرة'])
    );
    expect(labels).not.toContain('Next Page');
  });
});
