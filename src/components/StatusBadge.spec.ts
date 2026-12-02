import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import StatusBadge from './StatusBadge.vue';

describe('StatusBadge', () => {
  it('colours each variant with the semantic tokens', () => {
    const classes = (variant: 'success' | 'danger') =>
      mount(StatusBadge, { props: { variant }, slots: { default: 'Paid' } }).classes();
    expect(classes('success')).toContain('text-text-success');
    expect(classes('danger')).toContain('text-text-danger');
  });

  it('lets color replace the variant colours, and adds nothing without it', () => {
    const custom = mount(StatusBadge, { props: { variant: 'success', color: 'bg-black' } });
    expect(custom.classes()).toContain('bg-black');
    expect(custom.classes()).not.toContain('text-text-success');
    const plain = mount(StatusBadge, { props: { variant: 'default' } });
    expect(plain.classes()).not.toContain('undefined');
  });
});
