import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { nextTick, ref } from 'vue';
import { createContract } from '@/lib/table';
import { decodeQueryState, encodeQueryState } from '@/lib/queryState';
import { useTableState } from './useTableState';

// Characterization specs: they pin the current behavior (including the wire format of
// `baseParams`) so the table-state logic can be split into a core and a contract later.

describe('useTableState', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('defaults', () => {
    it('starts on page 1 with limit 10 and no search, filters or sort', () => {
      const state = useTableState({});

      expect(state.page.value).toBe(1);
      expect(state.cursor.value).toBeNull();
      expect(state.itemsPerPage.value).toBe(10);
      expect(state.search.value).toBe('');
      expect(state.sortKey.value).toBeUndefined();
      expect(state.order.value).toBeUndefined();
      expect(state.baseParams.value).toEqual({ limit: 10, page: 1 });
    });

    it('applies initial options', () => {
      const state = useTableState({
        limit: 25,
        initialSearch: 'abc',
        initialFilters: { status: 'active' },
        initialSort: { sortKey: 'name', order: 'DESC' },
      });

      expect(state.itemsPerPage.value).toBe(25);
      expect(state.search.value).toBe('abc');
      expect(state.filters.value).toEqual({ status: 'active' });
      expect(state.sortKey.value).toBe('name');
      expect(state.order.value).toBe('DESC');
    });
  });

  describe('baseParams wire format', () => {
    it('prefixes filters with filters[...] by default', () => {
      const state = useTableState({ initialFilters: { status: 'active', role: 'admin' } });

      expect(state.baseParams.value).toMatchObject({
        'filters[status]': 'active',
        'filters[role]': 'admin',
      });
    });

    it('puts filters at the root when the contract is flat', () => {
      const state = useTableState({
        contract: createContract({ request: { filters: 'flat' } }),
        initialFilters: { status: 'active' },
      });

      expect(state.baseParams.value.status).toBe('active');
      expect(state.baseParams.value).not.toHaveProperty('filters[status]');
    });

    it('keeps false and 0 but drops undefined, null and empty-string filters', () => {
      const state = useTableState({
        initialFilters: { a: false, b: 0, c: undefined, d: null, e: '' },
      });

      expect(state.baseParams.value).toMatchObject({ 'filters[a]': false, 'filters[b]': 0 });
      expect(state.baseParams.value).not.toHaveProperty('filters[c]');
      expect(state.baseParams.value).not.toHaveProperty('filters[d]');
      expect(state.baseParams.value).not.toHaveProperty('filters[e]');
    });

    it('sends sortKey and order only when set', () => {
      const state = useTableState({});
      expect(state.baseParams.value).not.toHaveProperty('sortKey', expect.anything());

      state.sort({ sortKey: 'name', order: 'ASC' });

      expect(state.baseParams.value).toMatchObject({ sortKey: 'name', order: 'ASC' });
    });

    it('merges the reactive extra query and lets it override built-in params', () => {
      const extra = ref<{ limit?: number; tenant: string }>({ tenant: 'a' });
      const state = useTableState({ query: extra });

      expect(state.baseParams.value.tenant).toBe('a');

      extra.value = { tenant: 'b', limit: 99 };

      expect(state.baseParams.value.tenant).toBe('b');
      expect(state.baseParams.value.limit).toBe(99);
    });

    it('sends page for offset pagination and never a cursor', () => {
      const state = useTableState({ paginationType: 'offset' });
      state.page.value = 3;
      state.cursor.value = 'abc';

      expect(state.baseParams.value.page).toBe(3);
      expect(state.baseParams.value).not.toHaveProperty('cursor');
    });

    it('sends cursor only once it is set for cursor pagination, and never a page', () => {
      const state = useTableState({ paginationType: 'cursor' });
      expect(state.baseParams.value).not.toHaveProperty('cursor');
      expect(state.baseParams.value).not.toHaveProperty('page');

      state.cursor.value = 'next-1';

      expect(state.baseParams.value.cursor).toBe('next-1');
      expect(state.baseParams.value).not.toHaveProperty('page');
    });

    it('sends neither page nor cursor when pagination type is none', () => {
      const state = useTableState({ paginationType: 'none' });

      expect(state.baseParams.value).not.toHaveProperty('page');
      expect(state.baseParams.value).not.toHaveProperty('cursor');
    });
  });

  describe('search', () => {
    it('debounces the search value used in params', async () => {
      const state = useTableState({ searchDebounce: 300 });

      state.search.value = 'john';
      await nextTick(); // the debounce timer starts from a watcher, so flush it first
      expect(state.isDebouncing.value).toBe(true);
      expect(state.debouncedSearch.value).toBe('');
      expect(state.baseParams.value.search).toBeUndefined();

      vi.advanceTimersByTime(300);
      await nextTick();

      expect(state.isDebouncing.value).toBe(false);
      expect(state.debouncedSearch.value).toBe('john');
      expect(state.baseParams.value.search).toBe('john');
    });

    it('omits an empty search from params', () => {
      const state = useTableState({ initialSearch: '' });

      expect(state.baseParams.value.search).toBeUndefined();
    });
  });

  describe('pagination reset', () => {
    it('resets page and cursor when the limit changes', async () => {
      const state = useTableState({});
      state.page.value = 4;
      state.cursor.value = 'abc';

      state.itemsPerPage.value = 20;
      await nextTick();

      expect(state.page.value).toBe(1);
      expect(state.cursor.value).toBeNull();
    });

    it('resets the page when filters change', async () => {
      const state = useTableState({});
      state.page.value = 4;

      state.setFilters({ status: 'active' });
      await nextTick();

      expect(state.page.value).toBe(1);
    });

    it('resets the page when sorting changes', async () => {
      const state = useTableState({});
      state.page.value = 4;

      state.sort({ sortKey: 'name', order: 'ASC' });
      await nextTick();

      expect(state.page.value).toBe(1);
    });

    it('resets the page when the debounced search changes', async () => {
      const state = useTableState({ searchDebounce: 100 });
      state.page.value = 4;

      state.search.value = 'x';
      await nextTick();
      vi.advanceTimersByTime(100);
      await nextTick();

      expect(state.page.value).toBe(1);
    });

    it('does not reset the page when only the page changes', async () => {
      const state = useTableState({});

      state.page.value = 5;
      await nextTick();

      expect(state.page.value).toBe(5);
    });
  });

  describe('filters', () => {
    it('merges partial filters', () => {
      const state = useTableState<{ a?: string; b?: string }>({ initialFilters: { a: '1' } });

      state.setFilters({ b: '2' });

      expect(state.filters.value).toEqual({ a: '1', b: '2' });
    });

    it('clears all filters when setFilters gets an empty object', () => {
      const state = useTableState({ initialFilters: { a: '1' } });

      state.setFilters({});

      expect(state.filters.value).toEqual({});
    });

    it('clears all filters with clearFilters', () => {
      const state = useTableState({ initialFilters: { a: '1' } });

      state.clearFilters();

      expect(state.filters.value).toEqual({});
      expect(state.hasFilters.value).toBe(false);
    });
  });

  describe('hasSearch, hasFilters, hasActiveFilters', () => {
    it('treats whitespace-only search as no search', () => {
      const state = useTableState({ initialSearch: '   ' });

      expect(state.hasSearch.value).toBe(false);
    });

    it('detects search from the raw value before the debounce settles', () => {
      const state = useTableState({});

      state.search.value = 'a';

      expect(state.hasSearch.value).toBe(true);
    });

    it.each([
      ['a non-empty string', { a: 'x' }, true],
      ['false', { a: false }, true],
      ['0', { a: 0 }, true],
      ['an empty string', { a: '' }, false],
      ['null', { a: null }, false],
      ['undefined', { a: undefined }, false],
      ['an empty array', { a: [] }, false],
      ['a non-empty array', { a: [1] }, true],
      ['an empty object', { a: {} }, false],
      ['a non-empty object', { a: { b: 1 } }, true],
    ])('hasFilters for %s', (_label, initialFilters, expected) => {
      const state = useTableState({ initialFilters });

      expect(state.hasFilters.value).toBe(expected);
    });

    it('hasActiveFilters is true for search alone or filters alone', () => {
      expect(useTableState({ initialSearch: 'a' }).hasActiveFilters.value).toBe(true);
      expect(useTableState({ initialFilters: { a: 1 } }).hasActiveFilters.value).toBe(true);
      expect(useTableState({}).hasActiveFilters.value).toBe(false);
    });
  });

  describe('urlState', () => {
    const memoryAdapter = (initial = '') => {
      let search = initial;
      const listeners = new Set<() => void>();
      return {
        read: () => search,
        write: vi.fn((next: string) => {
          search = next;
        }),
        subscribe: (cb: () => void) => {
          listeners.add(cb);
          return () => listeners.delete(cb);
        },
        change: (next: string) => {
          search = next;
          listeners.forEach((cb) => cb());
        },
      };
    };
    const company = { id: 42, name: 'Acme', logo: 'https://cdn.test/acme.png' };

    it('does nothing to the URL unless it is asked to', async () => {
      const adapter = memoryAdapter();
      const state = useTableState({});
      state.page.value = 3;
      await nextTick();
      expect(adapter.write).not.toHaveBeenCalled();
    });

    it('starts from what a shared link says, over the initial options', () => {
      const adapter = memoryAdapter(
        encodeQueryState({
          page: 4,
          limit: 50,
          search: 'ana',
          sortKey: 'name',
          order: 'DESC',
          filters: { company: 42 },
          selections: { company },
        })
      );
      const state = useTableState({
        urlState: { adapter },
        limit: 10,
        initialSearch: 'zed',
        initialFilters: { status: 'active' },
      });

      expect(state.page.value).toBe(4);
      expect(state.itemsPerPage.value).toBe(50);
      expect(state.search.value).toBe('ana');
      expect(state.sortKey.value).toBe('name');
      expect(state.order.value).toBe('DESC');
      expect(state.filters.value).toEqual({ status: 'active', company: 42 });
      expect(state.selectionOf('company')).toEqual(company);
      expect(state.baseParams.value).toMatchObject({ page: 4, limit: 50, search: 'ana' });
    });

    it('writes page, limit, sort and filters, and leaves the default state out', async () => {
      const adapter = memoryAdapter('tab=billing');
      const state = useTableState({ urlState: { adapter } });

      state.page.value = 2;
      await nextTick();
      expect(adapter.read()).toBe('tab=billing&page=2');
      state.itemsPerPage.value = 20;
      state.sort({ sortKey: 'name', order: 'ASC' });
      await nextTick();
      const params = new URLSearchParams(adapter.read());
      expect(params.get('tab')).toBe('billing');
      expect(params.get('limit')).toBe('20');
      expect(params.get('sortKey')).toBe('name');
      // limit, sort and filters reset the page, which goes back to the clean default
      expect(params.get('page')).toBeNull();
    });

    it('waits for the search debounce before writing it', async () => {
      const adapter = memoryAdapter();
      const state = useTableState({ urlState: { adapter }, searchDebounce: 300 });

      state.search.value = 'ana';
      await nextTick();
      expect(adapter.read()).toBe('');
      vi.advanceTimersByTime(300);
      await nextTick();
      expect(new URLSearchParams(adapter.read()).get('search')).toBe('ana');
    });

    it('saves the selected option with its filter and restores it from the link', async () => {
      const adapter = memoryAdapter();
      const state = useTableState({ urlState: { adapter } });

      state.setFilters({ company: 42 });
      state.setSelection('company', company);
      await nextTick();

      const link = adapter.read();
      expect(decodeQueryState(link)).toMatchObject({
        filters: { company: 42 },
        selections: { company },
      });

      const opened = useTableState({ urlState: { adapter: memoryAdapter(link) } });
      expect(opened.filters.value).toEqual({ company: 42 });
      expect(opened.selectionOf('company')).toEqual(company);
    });

    it('drops a selection when its filter is cleared, and all of them with clearFilters', async () => {
      const adapter = memoryAdapter();
      const state = useTableState({ urlState: { adapter } });
      state.setFilters({ company: 42, owner: 7 });
      state.setSelection('company', company);
      state.setSelection('owner', [{ id: 7, name: 'Ana' }]);
      await nextTick();

      state.setFilters({ company: undefined });
      await nextTick();
      expect(state.selections.value).toEqual({ owner: [{ id: 7, name: 'Ana' }] });

      state.clearFilters();
      await nextTick();
      expect(state.selections.value).toEqual({});
      expect(adapter.read()).toBe('');
    });

    it('removes a selection set to undefined or an empty list', () => {
      const state = useTableState({});
      state.setSelection('company', company);
      state.setSelection('company', undefined);
      state.setSelection('owners', []);
      expect(state.selections.value).toEqual({});
    });

    it('ignores a broken link and starts from the defaults', () => {
      const state = useTableState({
        urlState: { adapter: memoryAdapter('page=-4&limit=zzz&f=%%%&s=nope&order=up') },
      });
      expect(state.page.value).toBe(1);
      expect(state.itemsPerPage.value).toBe(10);
      expect(state.filters.value).toEqual({});
    });

    it('keeps the page out of the URL when asked, and uses the cursor for cursor paging', async () => {
      const noPage = memoryAdapter();
      const a = useTableState({ urlState: { adapter: noPage, page: false } });
      a.page.value = 3;
      await nextTick();
      expect(noPage.read()).toBe('');

      const cursorAdapter = memoryAdapter();
      const b = useTableState({ urlState: { adapter: cursorAdapter }, paginationType: 'cursor' });
      b.cursor.value = 'abc';
      await nextTick();
      expect(new URLSearchParams(cursorAdapter.read()).get('cursor')).toBe('abc');
      expect(new URLSearchParams(cursorAdapter.read()).get('page')).toBeNull();
    });

    it('prefixes the params so two tables on one page keep their own state', async () => {
      const adapter = memoryAdapter();
      const users = useTableState({ urlState: { adapter, prefix: 'u_' } });
      const orders = useTableState({ urlState: { adapter, prefix: 'o_' } });
      users.page.value = 2;
      await nextTick();
      orders.page.value = 5;
      await nextTick();
      expect(new URLSearchParams(adapter.read()).get('u_page')).toBe('2');
      expect(new URLSearchParams(adapter.read()).get('o_page')).toBe('5');
    });

    it('follows the back button', async () => {
      const adapter = memoryAdapter();
      const state = useTableState({ urlState: { adapter }, initialFilters: { status: 'all' } });
      state.setFilters({ status: 'active' });
      await nextTick();

      adapter.change(encodeQueryState({ page: 3, limit: 25 }));
      await nextTick();
      expect(state.itemsPerPage.value).toBe(25);
      expect(state.filters.value).toEqual({ status: 'all' });
    });
  });
});
