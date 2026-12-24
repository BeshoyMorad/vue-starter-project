import { afterEach, describe, expect, it } from 'vitest';
import { render, type VNode } from 'vue';
import { resetFormatDefaults, setFormatDefaults } from '@/utils/format';
import { columns } from './columnsUtil';
import type { Column } from './columnsUtil.types';

interface Row {
  id: number;
  name: string;
  about?: string | null;
  total?: number | string | null;
  rate?: number;
  size?: number;
  when?: string | null;
  active?: boolean;
  status?: string;
  email?: string;
  phone?: string;
  site?: string;
  logo?: string;
  tags?: string[];
  company: { name: string };
}

const row: Row = {
  id: 7,
  name: 'Acme',
  about: 'A very long description',
  total: 1234.5,
  rate: 25,
  size: 1536,
  when: '2024-03-05T10:00:00',
  active: true,
  status: 'HELD_BY_ADMIN',
  email: 'a@b.co',
  phone: '+14155552671',
  site: 'https://example.com/',
  logo: '/logo.png',
  tags: ['Sales', 'Ops', 'Dev'],
  company: { name: 'Acme Inc' },
};

/** Renders a column's cell for a row the way the table does and returns the markup. */
function cell(column: Column<Row>, data: Row = row): HTMLElement {
  const value =
    'accessorFn' in column && column.accessorFn
      ? column.accessorFn(data, 0)
      : data[(column as { accessorKey: keyof Row }).accessorKey];
  const out = (column.cell as (ctx: unknown) => string | VNode)({
    row: { original: data },
    getValue: () => value,
  });
  const host = document.createElement('div');
  if (typeof out === 'string') host.textContent = out;
  else render(out, host);
  return host;
}

afterEach(() => resetFormatDefaults());

describe('columns', () => {
  it('shows the id with a prefix', () => {
    expect(cell(columns.id<Row>()).textContent).toBe('#7');
    expect(cell(columns.id<Row>('ID', { prefix: 'ORD-' })).textContent).toBe('ORD-7');
  });

  it('reads a key, or a nested value with an id', () => {
    expect(cell(columns.text<Row>('name', 'Name')).textContent).toBe('Acme');
    const nested = columns.text<Row>({ id: 'company', value: (r) => r.company.name }, 'Company');
    expect(nested.id).toBe('company');
    expect(cell(nested).textContent).toBe('Acme Inc');
  });

  it('keeps the header: text or a function', () => {
    expect(columns.text<Row>('name', 'Name').header).toBe('Name');
    const header = () => 'Translated';
    expect(columns.text<Row>('name', header).header).toBe(header);
  });

  it('shows the fallback for an empty value, the default or its own', () => {
    const empty = { ...row, about: null };
    expect(cell(columns.text<Row>('about', 'About'), empty).textContent).toBe('—');
    setFormatDefaults({ fallback: 'N/A' });
    expect(cell(columns.number<Row>('total', 'Total'), { ...row, total: null }).textContent).toBe(
      'N/A'
    );
    expect(cell(columns.text<Row>('about', 'About', { fallback: '-' }), empty).textContent).toBe(
      '-'
    );
  });

  it('truncates long text and keeps it in the title', () => {
    const el = cell(
      columns.truncated<Row>('about', 'About', { maxWidth: 'max-w-24' })
    ).firstElementChild!;
    expect(el.className).toContain('truncate');
    expect(el.className).toContain('max-w-24');
    expect(el.getAttribute('title')).toBe('A very long description');
  });

  it('renders a copy button, an avatar and an image', () => {
    expect(
      cell(columns.copy<Row>('email', 'Email')).querySelector('button')?.textContent
    ).toContain('a@b.co');
    const avatar = cell(columns.avatar<Row>('name', 'Customer', { logo: (r) => r.logo }));
    expect(avatar.textContent).toContain('Acme');
    const image = cell(columns.image<Row>('logo', 'Logo', { alt: (r) => r.name })).querySelector(
      'img'
    )!;
    expect(image.getAttribute('src')).toBe('/logo.png');
    expect(image.getAttribute('alt')).toBe('Acme');
  });

  it('formats numbers, currency, percentages and sizes', () => {
    expect(cell(columns.number<Row>('total', 'Total')).textContent).toBe('1,234.5');
    expect(
      cell(columns.currency<Row>('total', 'Total', { format: { currency: 'EUR' } })).textContent
    ).toBe('€1,234.50');
    expect(cell(columns.percentage<Row>('rate', 'Rate')).textContent).toBe('25%');
    expect(cell(columns.fileSize<Row>('size', 'Size')).textContent).toBe('1.54 KB');
    expect(
      cell(columns.currency<Row>('total', 'Total'), { ...row, total: '99.9' }).textContent
    ).toBe('$99.90');
  });

  it('formats dates by mode', () => {
    expect(cell(columns.date<Row>('when', 'When', { mode: 'date' })).textContent).toBe(
      '05 Mar, 2024'
    );
    expect(cell(columns.date<Row>('when', 'When')).textContent).toContain('2024');
    const past = new Date(Date.now() - 3 * 3600_000).toISOString();
    expect(
      cell(columns.date<Row>('when', 'When', { mode: 'relative' }), { ...row, when: past })
        .textContent
    ).toBe('3 hours ago');
  });

  it('shows a boolean as a tick or a cross with a spoken label', () => {
    expect(cell(columns.boolean<Row>('active', 'Active')).textContent).toBe('Yes');
    expect(
      cell(columns.boolean<Row>('active', 'Active'), { ...row, active: false }).textContent
    ).toBe('No');
    expect(
      cell(columns.boolean<Row>('active', 'Active', { labels: { yes: 'Oui', no: 'Non' } }))
        .textContent
    ).toBe('Oui');
  });

  it('shows a badge coloured by value', () => {
    const badge = cell(
      columns.badge<Row>('status', 'Status', { variants: { HELD_BY_ADMIN: 'warning' } })
    ).firstElementChild!;
    expect(badge.textContent).toBe('Held By Admin');
    expect(badge.className).toContain('text-text-warning');
    const other = cell(columns.badge<Row>('status', 'Status')).firstElementChild!;
    expect(other.className).toContain('text-text-caption');
  });

  it('makes phone and email links, and only http(s) addresses become links', () => {
    expect(
      cell(columns.phone<Row>('phone', 'Phone')).querySelector('a')?.getAttribute('href')
    ).toBe('tel:+14155552671');
    expect(cell(columns.phone<Row>('phone', 'Phone')).textContent).toBe('+1 415 555 2671');
    expect(
      cell(columns.email<Row>('email', 'Email')).querySelector('a')?.getAttribute('href')
    ).toBe('mailto:a@b.co');
    const link = cell(columns.link<Row>('site', 'Site')).querySelector('a')!;
    expect(link.getAttribute('href')).toBe('https://example.com/');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.textContent).toBe('example.com');
    expect(
      cell(columns.link<Row>('site', 'Site'), {
        ...row,
        site: 'javascript:alert(1)',
      }).querySelector('a')
    ).toBeNull();
  });

  it('shows the first item of a list and how many more', () => {
    expect(cell(columns.list<Row>('tags', 'Tags')).textContent).toBe('Sales+2');
    expect(cell(columns.list<Row>('tags', 'Tags'), { ...row, tags: ['One'] }).textContent).toBe(
      'One'
    );
    expect(cell(columns.list<Row>('tags', 'Tags'), { ...row, tags: [] }).textContent).toBe('—');
  });

  it('makes custom and actions columns', () => {
    const custom = columns.custom<Row>('shout', 'Shout', (r) => r.name.toUpperCase());
    expect(custom.id).toBe('shout');
    expect(cell(custom).textContent).toBe('ACME');
    const actions = columns.actions<Row>((r) => `edit ${r.id}`);
    expect(actions.id).toBe('actions');
    expect(actions.header).toBe('');
    expect(actions.enableSorting).toBe(false);
    expect(cell(actions).textContent).toBe('edit 7');
  });

  it('passes align, width, sortable and column overrides to TanStack', () => {
    const column = columns.text<Row>('name', 'Name', {
      align: 'center',
      width: '8rem',
      sortable: false,
      column: { id: 'custom-id' },
    });
    expect(column.meta).toEqual({ align: 'center', width: '8rem' });
    expect(column.enableSorting).toBe(false);
    expect(column.id).toBe('custom-id');
  });
});
