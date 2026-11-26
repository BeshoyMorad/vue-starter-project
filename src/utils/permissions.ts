// Permission checks as one plain function: no store, no composable, nothing to set up.
//
// `granted` is the signed-in user's permissions as a list of `resource.action` strings. Backends
// send them in different shapes; turn yours into that list once, where you keep the user:
//
//   ['users.list', 'users.create']                       -> use as it is
//   { users: ['list', 'create'] }                        -> Object.entries(p).flatMap(([r, as]) => as.map((a) => `${r}.${a}`))
//   [{ name: 'users.list' }, { name: 'users.create' }]   -> p.map((x) => x.name)
//
// Type the list as a union of names (`type Permission = 'users.list' | 'users.create'`) and `can`
// rejects a misspelt name at compile time.
//
// Hiding a button is not authorization: guard the route too, and the backend checks again.

/**
 * Whether the user may do something.
 *
 * - `can(user.permissions, 'users.create')`: one permission.
 * - `can(user.permissions, ['users.edit', 'users.delete'])`: any of them (the default).
 * - `can(user.permissions, ['users.edit', 'users.delete'], 'all')`: every one of them.
 *
 * No permissions (logged out, not loaded yet) means no access. An empty `required` list means
 * nothing is required, so it is allowed.
 */
export function can<TPermission extends string>(
  granted: readonly TPermission[] | null | undefined,
  required: NoInfer<TPermission> | readonly NoInfer<TPermission>[],
  mode: 'any' | 'all' = 'any'
): boolean {
  const list: readonly TPermission[] = typeof required === 'string' ? [required] : required;
  if (list.length === 0) return true;
  if (!granted) return false;

  const has = (permission: TPermission) => granted.includes(permission);
  return mode === 'all' ? list.every(has) : list.some(has);
}
