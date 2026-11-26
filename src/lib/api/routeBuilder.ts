// Named API routes: write each URL once, with its method and `{param}` placeholders, and build
// URLs by name. No dependencies; the app's routes live in `endpoints.ts`.
//
//   const { route, endpoint } = createRoutes({
//     'users.detail': { uri: 'users/{id}', method: 'GET' },
//     'users.list': { uri: 'users/{team?}', method: 'GET' },
//   });
//
//   route('users.detail', { id: 7 })                  -> '/users/7'
//   route('users.detail', { id: 7, include: 'roles' }) -> '/users/7?include=roles'
//   route('users.list')                               -> '/users'
//   endpoint('users.detail', { id: 7 })               -> { url: '/users/7', method: 'GET' }
//   route('users.detail')                             -> type error: `id` is required

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RouteDefinition {
  /** The path, relative to the API base url. `{id}` is required, `{id?}` optional. */
  uri: string;
  method: HttpMethod;
}

type ParamValue = string | number;

/** A query value: lists are sent as repeated keys (`tag=a&tag=b`); null and undefined are left out. */
type QueryValue = ParamValue | boolean | null | undefined | readonly ParamValue[];

/** The placeholders of a uri: `users/{id}/posts/{post?}` -> `{ id: ParamValue; post?: ParamValue }`. */
type PathParams<TUri extends string> = TUri extends `${string}{${infer Name}}${infer Rest}`
  ? (Name extends `${infer Optional}?`
      ? { [K in Optional]?: ParamValue }
      : { [K in Name]: ParamValue }) &
      PathParams<Rest>
  : unknown;

/** Path params plus anything else, which goes to the query string. */
export type RouteParams<TUri extends string> = PathParams<TUri> & Record<string, QueryValue>;

/** `params` may be left out only when the uri has no required placeholder. */
type ParamsArg<TUri extends string> =
  Record<string, never> extends PathParams<TUri>
    ? [params?: RouteParams<TUri>]
    : [params: RouteParams<TUri>];

const PLACEHOLDER = /\{(\w+)(\?)?\}/g;

function buildUrl(name: string, uri: string, params: Record<string, QueryValue> = {}): string {
  const used = new Set<string>();

  const path = uri.replace(PLACEHOLDER, (_match, key: string, optional?: string) => {
    used.add(key);
    const value = params[key];
    if (value === undefined || value === null || value === '') {
      if (optional) return '';
      throw new Error(`[api] Route "${name}" needs the "${key}" param.`);
    }
    return encodeURIComponent(String(value));
  });

  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (used.has(key) || value === undefined || value === null) continue;
    for (const item of Array.isArray(value) ? value : [value]) query.append(key, String(item));
  }

  // An optional placeholder left empty must not leave `//` or a trailing `/` behind.
  const cleanPath = `/${path}`.replace(/\/{2,}/g, '/').replace(/(.)\/$/, '$1');
  const search = query.toString();
  return search ? `${cleanPath}?${search}` : cleanPath;
}

/** Builds the `route` and `endpoint` helpers for a set of named routes. */
export function createRoutes<const TRoutes extends Record<string, RouteDefinition>>(
  routes: TRoutes
) {
  const definition = <TName extends keyof TRoutes & string>(name: TName): TRoutes[TName] => {
    const found = routes[name];
    if (!found) throw new Error(`[api] Unknown route "${name}". Add it to the routes first.`);
    return found;
  };

  /** The URL of a named route, with its params filled in and the rest as the query string. */
  function route<TName extends keyof TRoutes & string>(
    name: TName,
    ...[params]: ParamsArg<TRoutes[TName]['uri']>
  ): string {
    return buildUrl(name, definition(name).uri, params);
  }

  /** The URL and the method, ready to spread into a request: `api.request({ ...endpoint(...), data })`. */
  function endpoint<TName extends keyof TRoutes & string>(
    name: TName,
    ...[params]: ParamsArg<TRoutes[TName]['uri']>
  ): { url: string; method: TRoutes[TName]['method'] } {
    const { uri, method } = definition(name);
    return { url: buildUrl(name, uri, params), method };
  }

  return { routes, route, endpoint };
}
