import { defineComponent } from 'vue';
import { vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import type { TableFetcher } from '@/lib/table';
import { server, mountWithProviders } from './setup';

/** Runs a composable inside a mounted component (Pinia and Vue Query installed) and returns it. */
export function setupComposable<T>(factory: () => T): T {
  let result!: T;
  const component = defineComponent({
    setup() {
      result = factory();
      return () => null;
    },
  });
  mountWithProviders(component);
  return result;
}

let endpointSeq = 0;

/** A unique endpoint per test, so the shared query cache never leaks between tests. */
export const nextEndpoint = () => `/items-${++endpointSeq}`;

/** Registers a GET handler on the shared MSW server and returns the URLs it received. */
export function serve(endpoint: string, respond: (url: URL) => object, status = 200) {
  const urls: URL[] = [];
  server.use(
    http.get(`*${endpoint}`, ({ request }) => {
      const url = new URL(request.url);
      urls.push(url);
      return HttpResponse.json(respond(url), { status });
    })
  );
  return urls;
}

export const waitFor = (assertion: () => void) => vi.waitFor(assertion, { timeout: 2000 });

/** The most recent request the handler received; fails the test if there was none. */
export function lastUrl(urls: URL[]): URL {
  const url = urls.at(-1);
  if (!url) throw new Error('No request reached the handler');
  return url;
}

/** A `fetch`-based fetcher: the second transport, used to prove the fetcher port is real. */
export const fetchFetcher: TableFetcher = async (endpoint, params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  });
  const res = await fetch(`http://localhost${endpoint}?${query}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};
