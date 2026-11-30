import type { RowData } from '@tanstack/vue-table';

// What a column can say about its own cell, read by TableHead and TableRow: `meta: { align, width }`.
declare module '@tanstack/vue-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: 'left' | 'center' | 'right';
    width?: string;
    colSpan?: number;
  }
}
