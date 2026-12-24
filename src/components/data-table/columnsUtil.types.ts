import type { ColumnDef } from '@tanstack/vue-table';
import type {
  FormatCurrencyOptions,
  FormatDateOptions,
  FormatFileSizeOptions,
  FormatNumberOptions,
  FormatPercentageOptions,
  FormatRelativeTimeOptions,
  FormatPhoneOptions,
} from '@/utils/format';

/** The colours of `StatusBadge`. */
export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'primary';

export type Column<TData> = ColumnDef<TData, unknown>;

/** A column title: text, or a function so a translated title follows the language (`() => t('name')`). */
export type ColumnHeader = string | (() => string);

/**
 * Where the column reads its value: a key of the row (`'name'`), or an id with a function for a
 * nested or derived value (`{ id: 'company', value: (row) => row.company.name }`).
 */
export type ColumnSource<TData> =
  (keyof TData & string) | { id: string; value: (row: TData) => unknown };

export interface ColumnOptions<TData> {
  /** Classes added to the cell's content. */
  class?: string;
  /** What an empty value shows. Default: the `fallback` of `setFormatDefaults` (`—`). */
  fallback?: string;
  /** Sets `meta.align` (the table centres `center`). */
  align?: 'left' | 'center' | 'right';
  /** Sets `meta.width` (`'8rem'`). */
  width?: string;
  /** `false` turns sorting off for this column. */
  sortable?: boolean;
  /** Any TanStack column field; it wins over what the builder set. */
  column?: Partial<Column<TData>>;
}

export interface IdColumnOptions<TData> extends ColumnOptions<TData> {
  /** In front of the id. Default `#`. */
  prefix?: string;
  /** The row key that holds the id. Default `id`. */
  key?: keyof TData & string;
}

export interface TruncatedColumnOptions<TData> extends ColumnOptions<TData> {
  /** A Tailwind max-width class. Default `max-w-56`. The full text shows on hover. */
  maxWidth?: string;
}

export interface NumberColumnOptions<TData> extends ColumnOptions<TData> {
  format?: FormatNumberOptions;
}
export interface CurrencyColumnOptions<TData> extends ColumnOptions<TData> {
  format?: FormatCurrencyOptions;
}
export interface PercentageColumnOptions<TData> extends ColumnOptions<TData> {
  format?: FormatPercentageOptions;
}
export interface FileSizeColumnOptions<TData> extends ColumnOptions<TData> {
  format?: FormatFileSizeOptions;
}
export interface PhoneColumnOptions<TData> extends ColumnOptions<TData> {
  format?: FormatPhoneOptions;
}

export interface DateColumnOptions<TData> extends ColumnOptions<TData> {
  /** `date`, `datetime` (default), `time`, `month`, or `relative` ("3 hours ago"). */
  mode?: 'date' | 'datetime' | 'time' | 'month' | 'relative';
  format?: FormatDateOptions & FormatRelativeTimeOptions;
}

export interface BooleanColumnOptions<TData> extends ColumnOptions<TData> {
  /** Spoken (and shown, with `showText`) names. Defaults `Yes` and `No`. */
  labels?: { yes: string; no: string };
  showText?: boolean;
}

export interface BadgeColumnOptions<TData> extends ColumnOptions<TData> {
  /** The badge colour for each value: `{ active: 'success', blocked: 'danger' }`. Others are `default`. */
  variants?: Record<string, BadgeVariant>;
  /** The text. Default: the value written for people (`HELD_BY_ADMIN` -> `Held By Admin`). */
  label?: (value: string) => string;
}

export interface AvatarColumnOptions<TData> extends ColumnOptions<TData> {
  /** The logo of the row. */
  logo?: (row: TData) => string | null | undefined;
  size?: 'sm' | 'md' | 'lg';
}

export interface ImageColumnOptions<TData> extends ColumnOptions<TData> {
  /** The `alt` text for each row. Default: empty (decorative). */
  alt?: (row: TData) => string;
  /** Size classes. Default `size-10`. */
  size?: string;
}

export interface LinkColumnOptions<TData> extends ColumnOptions<TData> {
  /** The link text. Default: the url without the protocol. */
  label?: (row: TData) => string;
}

export interface ListColumnOptions<TData> extends ColumnOptions<TData> {
  /** How an item is written. Default: the item as text. */
  label?: (item: unknown) => string;
}
