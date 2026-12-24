import { h, type VNode } from 'vue';
import CopyText from '@/components/CopyText.vue';
import EntityAvatar from '@/components/EntityAvatar.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import Icon from '@/components/icon/Icon.vue';
import {
  formatCurrency,
  formatDate,
  formatFileSize,
  formatNumber,
  formatPercentage,
  formatPhone,
  formatRelativeTime,
  formatStatus,
  getFormatDefaults,
} from '@/utils/format';
import { cn } from '@/utils';
import type {
  AvatarColumnOptions,
  BadgeColumnOptions,
  BooleanColumnOptions,
  Column,
  ColumnHeader,
  ColumnOptions,
  ColumnSource,
  DateColumnOptions,
  IdColumnOptions,
  ImageColumnOptions,
  LinkColumnOptions,
  ListColumnOptions,
  PhoneColumnOptions,
  TruncatedColumnOptions,
} from './columnsUtil.types';

// Ready-made TanStack columns for what tables usually show, in one object like `rules` for forms:
//
//   const columns = [
//     columns.id('ID'),
//     columns.avatar('name', 'Customer', { logo: (row) => row.logo }),
//     columns.truncated('about', 'About'),
//     columns.currency('total', () => t('orders.total'), { format: { currency: 'EUR' } }),
//     columns.date('createdAt', 'Created', { mode: 'relative' }),
//     columns.badge('status', 'Status', { variants: { active: 'success', blocked: 'danger' } }),
//   ];
//
// Every builder is `(source, header, options?)`. `source` is a key of the row, or
// `{ id, value: (row) => ... }` for a nested value. `header` is text or a function (`() => t(...)`).
// Empty values show the `fallback` of `setFormatDefaults`. `options.column` overrides anything.

type Cell = string | VNode;

const isEmpty = (value: unknown) => value === null || value === undefined || value === '';
const text = (value: unknown) => String(value);
const fallbackOf = (options?: { fallback?: string }) =>
  options?.fallback ?? getFormatDefaults().fallback;
const span = (content: Cell, ...classes: (string | undefined)[]) =>
  h('span', { class: cn(...classes) }, [content]);

/** Builds the column; `render` gets the value and the row, and is skipped (fallback) when the value is empty. */
function build<TData>(
  source: ColumnSource<TData>,
  header: ColumnHeader,
  options: ColumnOptions<TData> | undefined,
  render: (value: unknown, row: TData) => Cell,
  { keepEmpty = false } = {}
): Column<TData> {
  const accessor =
    typeof source === 'string'
      ? { id: source, accessorKey: source }
      : { id: source.id, accessorFn: source.value };
  return {
    ...accessor,
    header,
    ...(options?.sortable === false && { enableSorting: false }),
    meta: { align: options?.align, width: options?.width },
    cell: ({ row, getValue }) => {
      const value = getValue();
      return !keepEmpty && isEmpty(value)
        ? span(fallbackOf(options), options?.class)
        : render(value, row.original);
    },
    ...options?.column,
  } as Column<TData>;
}

/** A column of numbers that share one shape: a formatter and its `format` option. */
const numeric =
  <TFormat extends { fallback?: string }>(
    format: (value: number | string | null | undefined, options?: TFormat) => string
  ) =>
  <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: ColumnOptions<TData> & { format?: TFormat }
  ) =>
    build(source, header, options, (value) =>
      span(
        format(value as number, { fallback: fallbackOf(options), ...options?.format } as TFormat),
        'tabular-nums',
        options?.class
      )
    );

const urlLabel = (url: string) => url.replace(/^[a-z]+:\/\//i, '').replace(/\/$/, '');

export const columns = {
  /** `#123`. Reads `id` unless `options.key` says otherwise. */
  id: <TData extends { id: string | number }>(
    header: ColumnHeader = 'ID',
    options?: IdColumnOptions<TData>
  ): Column<TData> =>
    build<TData>(options?.key ?? 'id', header, options, (value) =>
      span(`${options?.prefix ?? '#'}${text(value)}`, 'tabular-nums', options?.class)
    ),

  /** The value as text. */
  text: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: ColumnOptions<TData>
  ) => build(source, header, options, (value) => span(text(value), options?.class)),

  /** Long text on one line with an ellipsis; the full text shows on hover. */
  truncated: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: TruncatedColumnOptions<TData>
  ) =>
    build(source, header, options, (value) =>
      h(
        'span',
        {
          class: cn('block truncate', options?.maxWidth ?? 'max-w-56', options?.class),
          title: text(value),
          dir: 'auto',
        },
        text(value)
      )
    ),

  /** The value as text with a copy button. */
  copy: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: ColumnOptions<TData>
  ) =>
    build(source, header, options, (value) =>
      h(CopyText, { text: text(value), class: options?.class })
    ),

  /** A logo (or the first letters) and the name. */
  avatar: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: AvatarColumnOptions<TData>
  ) =>
    build(source, header, options, (value, row) =>
      h(EntityAvatar, {
        name: text(value),
        logo: options?.logo?.(row) ?? null,
        size: options?.size ?? 'sm',
      })
    ),

  /** A picture. */
  image: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: ImageColumnOptions<TData>
  ) =>
    build(source, header, options, (value, row) =>
      h('img', {
        src: text(value),
        alt: options?.alt?.(row) ?? '',
        loading: 'lazy',
        class: cn('rounded-md object-cover', options?.size ?? 'size-10', options?.class),
      })
    ),

  /** A number in the locale's digits and separators. */
  number: numeric(formatNumber),

  /** An amount with its currency (`setFormatDefaults({ currency })`, or `format.currency`). */
  currency: numeric(formatCurrency),

  /** A percentage: `50` shows `50%` (`format.ratio` for `0.5`). */
  percentage: numeric(formatPercentage),

  /** A size in bytes written as `1.5 MB`. */
  fileSize: numeric(formatFileSize),

  /** A date, a date with time (default), a time, a month, or `relative` ("3 hours ago"). */
  date: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: DateColumnOptions<TData>
  ) =>
    build(source, header, options, (value) => {
      const format = { fallback: fallbackOf(options), ...options?.format };
      const mode = options?.mode ?? 'datetime';
      const shown =
        mode === 'relative'
          ? formatRelativeTime(value as string, format)
          : formatDate(value as string, { mode, ...format });
      return span(shown, 'whitespace-nowrap', options?.class);
    }),

  /** A tick or a cross, with the words spoken to screen readers. */
  boolean: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: BooleanColumnOptions<TData>
  ) =>
    build(
      source,
      header,
      options,
      (value) => {
        const yes = Boolean(value);
        const word = (yes ? options?.labels?.yes : options?.labels?.no) ?? (yes ? 'Yes' : 'No');
        return h('span', { class: cn('flex items-center gap-1', options?.class) }, [
          h(Icon, {
            icon: yes ? 'hugeicons--tick-02' : 'hugeicons--cancel-01',
            class: yes ? 'text-text-success' : 'text-text-caption',
          }),
          h('span', { class: options?.showText ? 'text-sm' : 'sr-only' }, word),
        ]);
      },
      { keepEmpty: true }
    ),

  /** A coloured pill: the colour comes from the value (`variants`), the text is the value written for people. */
  badge: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: BadgeColumnOptions<TData>
  ) =>
    build(source, header, options, (value) => {
      const key = text(value);
      return h(
        StatusBadge,
        { variant: options?.variants?.[key] ?? 'default', class: options?.class },
        () => options?.label?.(key) ?? formatStatus(key)
      );
    }),

  /** A phone number written for people, as a `tel:` link. */
  phone: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: PhoneColumnOptions<TData>
  ) =>
    build(source, header, options, (value) =>
      h(
        'a',
        {
          href: `tel:${text(value)}`,
          dir: 'ltr',
          class: cn('hover:text-text-primary tabular-nums', options?.class),
        },
        formatPhone(text(value), options?.format)
      )
    ),

  /** An email address as a `mailto:` link. */
  email: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: ColumnOptions<TData>
  ) =>
    build(source, header, options, (value) =>
      h(
        'a',
        { href: `mailto:${text(value)}`, class: cn('hover:text-text-primary', options?.class) },
        text(value)
      )
    ),

  /** A web address as a link that opens in a new tab. Only `http` and `https` become links. */
  link: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: LinkColumnOptions<TData>
  ) =>
    build(source, header, options, (value, row) => {
      const url = text(value);
      const label = options?.label?.(row) ?? urlLabel(url);
      if (!/^https?:\/\//i.test(url)) return span(label, options?.class);
      return h(
        'a',
        {
          href: url,
          target: '_blank',
          rel: 'noopener noreferrer',
          class: cn('text-text-primary hover:underline', options?.class),
        },
        label
      );
    }),

  /** The first item of a list and how many more there are: `Sales +2`. */
  list: <TData>(
    source: ColumnSource<TData>,
    header: ColumnHeader,
    options?: ListColumnOptions<TData>
  ) =>
    build(source, header, options, (value) => {
      const items = Array.isArray(value) ? (value as unknown[]) : [];
      if (items.length === 0) return span(fallbackOf(options), options?.class);
      const label = options?.label ?? text;
      return h('span', { class: cn('flex items-center gap-1 whitespace-nowrap', options?.class) }, [
        h('span', label(items[0])),
        items.length > 1 &&
          h('span', { class: 'text-text-primary font-semibold' }, `+${items.length - 1}`),
      ]);
    }),

  /** Anything else: you write the cell. `render` gets the row and returns text or a vnode. */
  custom: <TData>(
    id: string,
    header: ColumnHeader,
    render: (row: TData) => Cell,
    options?: ColumnOptions<TData>
  ): Column<TData> =>
    build<TData>({ id, value: (row) => row }, header, options, (_value, row) => render(row), {
      keepEmpty: true,
    }),

  /** The last column for buttons and menus: no title, never sorted. `render` gets the row. */
  actions: <TData>(
    render: (row: TData) => Cell,
    options?: ColumnOptions<TData> & { header?: ColumnHeader }
  ): Column<TData> =>
    columns.custom('actions', options?.header ?? '', render, {
      sortable: false,
      align: 'center',
      ...options,
    }),
};
