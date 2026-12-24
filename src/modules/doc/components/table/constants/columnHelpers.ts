export interface Customer {
  id: number;
  name: string;
  logo: string | null;
  email: string;
  phone: string;
  site: string;
  about: string;
  total: string;
  share: number;
  active: boolean;
  status: string;
  tags: string[];
  createdAt: string;
}

export const CUSTOMERS: Customer[] = [
  {
    id: 1,
    name: 'Acme Inc',
    logo: null,
    email: 'billing@acme.test',
    phone: '+14155552671',
    site: 'https://acme.test',
    about: 'Makers of anvils, rockets and everything else a coyote could want.',
    total: '12450.5',
    share: 42.5,
    active: true,
    status: 'ACTIVE',
    tags: ['Retail', 'Tools', 'Export'],
    createdAt: '2024-03-05T10:00:00',
  },
  {
    id: 2,
    name: 'Globex',
    logo: null,
    email: 'ops@globex.test',
    phone: '+442071234567',
    site: 'https://globex.test',
    about: 'A short line.',
    total: '980',
    share: 7,
    active: false,
    status: 'HELD_BY_ADMIN',
    tags: ['Energy'],
    createdAt: '2023-11-20T16:30:00',
  },
];

export const COLUMN_HELPERS_IMPORT = `import { columns } from '@/components';`;

export const COLUMN_HELPERS_CODE = `import { h } from 'vue';
import { Button, columns } from '@/components';

const customerColumns = [
  columns.id('ID'),
  columns.avatar('name', 'Customer', { logo: (row) => row.logo }),
  columns.email('email', 'Email'),
  columns.phone('phone', 'Phone'),
  columns.link('site', 'Website'),
  columns.truncated('about', 'About', { maxWidth: 'max-w-40' }),
  columns.currency('total', 'Total', { format: { currency: 'EUR' } }),
  columns.percentage('share', 'Share'),
  columns.boolean('active', 'Active'),
  columns.badge('status', 'Status', { variants: { ACTIVE: 'success', HELD_BY_ADMIN: 'warning' } }),
  columns.list('tags', 'Tags'),
  columns.date('createdAt', 'Created', { mode: 'relative' }),
  // a nested value: an id and a function
  columns.text({ id: 'domain', value: (row) => new URL(row.site).host }, 'Domain'),
  // anything else
  columns.actions((row) => h(Button, { size: 'sm', kind: 'ghost', testId: 'edit' }, () => 'Edit')),
];`;

export const COLUMN_HELPERS_OPTIONS = `// Every helper: (source, header, options?)
//   source   a key of the row, or { id, value: (row) => ... } for a nested or derived value
//   header   text, or a function so it follows the language: () => t('orders.total')
//   options  class, fallback (empty value), align, width, sortable, column (any TanStack field)
//   plus     format (number, currency, percentage, fileSize, phone, date), prefix (id),
//            variants and label (badge), logo and size (avatar), maxWidth (truncated), ...
//
// id, text, truncated, copy, avatar, image, number, currency, percentage, fileSize, date, boolean,
// badge, phone, email, link, list, custom(id, header, render), actions(render)`;
