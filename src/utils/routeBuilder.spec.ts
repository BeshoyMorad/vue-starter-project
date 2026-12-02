import { describe, it, expect } from 'vitest';
import { createRoutes } from './routeBuilder';

const { route, endpoint } = createRoutes({
  'users.list': { uri: 'users', method: 'GET' },
  'users.detail': { uri: 'users/{id}', method: 'GET' },
  'users.edit': { uri: 'users/{id}', method: 'PATCH' },
  'teams.members': { uri: 'teams/{team}/members/{member?}', method: 'GET' },
});

describe('route', () => {
  it('builds a route without params', () => {
    expect(route('users.list')).toBe('/users');
  });

  it('fills the placeholders', () => {
    expect(route('users.detail', { id: 7 })).toBe('/users/7');
    expect(route('teams.members', { team: 'a', member: 3 })).toBe('/teams/a/members/3');
  });

  it('drops an optional placeholder that is not given, without a trailing slash', () => {
    expect(route('teams.members', { team: 'a' })).toBe('/teams/a/members');
  });

  it('sends every other param as the query string, lists as repeated keys', () => {
    expect(route('users.list', { page: 2, search: 'al', tag: ['a', 'b'], empty: undefined })).toBe(
      '/users?page=2&search=al&tag=a&tag=b'
    );
    expect(route('users.detail', { id: 7, include: 'roles' })).toBe('/users/7?include=roles');
  });

  it('encodes values, so user input cannot change the path', () => {
    expect(route('users.detail', { id: '../admin?x=1' })).toBe('/users/..%2Fadmin%3Fx%3D1');
  });

  it('fails clearly when a required param is missing at runtime', () => {
    // @ts-expect-error -- `id` is required by the uri
    expect(() => route('users.detail', {})).toThrow('Route "users.detail" needs the "id" param.');
  });

  it('checks the params at compile time', () => {
    // @ts-expect-error -- no params given for a uri that needs `id`
    expect(() => route('users.detail')).toThrow();
    // @ts-expect-error -- unknown route name
    expect(() => route('users.unknown')).toThrow('Unknown route "users.unknown"');
  });
});

describe('endpoint', () => {
  it('returns the url and the method, ready for a request', () => {
    expect(endpoint('users.edit', { id: 7 })).toEqual({ url: '/users/7', method: 'PATCH' });
  });
});
