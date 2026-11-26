import { describe, it, expect } from 'vitest';
import { can } from './permissions';

// As the API sends them: plain strings.
const granted: string[] = ['users.list', 'users.create'];
const none: string[] = [];

describe('can', () => {
  it('checks one permission', () => {
    expect(can(granted, 'users.list')).toBe(true);
    expect(can(granted, 'users.delete')).toBe(false);
  });

  it('allows any of several by default', () => {
    expect(can(granted, ['users.delete', 'users.create'])).toBe(true);
    expect(can(granted, ['users.delete', 'orders.list'])).toBe(false);
  });

  it('requires every one with "all"', () => {
    expect(can(granted, ['users.list', 'users.create'], 'all')).toBe(true);
    expect(can(granted, ['users.list', 'users.delete'], 'all')).toBe(false);
  });

  it('denies when the user has no permissions (logged out or not loaded)', () => {
    expect(can(undefined, 'users.list')).toBe(false);
    expect(can(null, 'users.list')).toBe(false);
    expect(can(none, 'users.list')).toBe(false);
  });

  it('allows when nothing is required', () => {
    expect(can(undefined, [])).toBe(true);
  });

  it('rejects a misspelt name when the list is typed', () => {
    type Permission = 'users.list' | 'users.create';
    const typed: Permission[] = ['users.list'];

    // @ts-expect-error -- 'user.list' is not a Permission
    expect(can(typed, 'user.list')).toBe(false);
    expect(can(typed, 'users.create')).toBe(false);
  });

  it('matches whole permissions, not parts of them', () => {
    const listAll: string[] = ['users.listAll'];

    expect(can(granted, 'users')).toBe(false);
    expect(can(listAll, 'users.list')).toBe(false);
  });
});
