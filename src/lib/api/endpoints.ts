import { createRoutes } from '@/utils/routeBuilder';

// Every backend URL the app calls, by name. Add a route here first, then call it by name:
//   api.get(apiRoute('users.detail', { id }))
//   api.request({ ...apiEndpoint('users.edit', { id }), data: payload })
// `{id}` is a required param, `{id?}` an optional one; any other param goes to the query string.

export const {
  routes,
  route: apiRoute,
  endpoint: apiEndpoint,
} = createRoutes({
  // USERS
  'users.list': { uri: 'users', method: 'GET' },
  'users.create': { uri: 'users', method: 'POST' },
  'users.detail': { uri: 'users/{id}', method: 'GET' },
  'users.edit': { uri: 'users/{id}', method: 'PATCH' },
  'users.delete': { uri: 'users/{id}', method: 'DELETE' },

  // AUTH
  'auth.login': { uri: 'login', method: 'POST' },
  'auth.logout': { uri: 'logout', method: 'POST' },
  'auth.refresh-token': { uri: 'refresh-token', method: 'POST' },
  'auth.profile': { uri: 'profile', method: 'GET' },

  // STARTER
  'starter.profile': { uri: 'starter/profile', method: 'GET' },

  // STORAGE
  'storage.presigned-url': { uri: 'storage/presigned-url', method: 'POST' },
});
