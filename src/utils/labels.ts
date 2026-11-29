/**
 * Components take their UI text through props with English defaults. A project without i18n
 * changes nothing; a project with i18n passes translated strings.
 */

/** Overrides win; `undefined` entries fall back to the default. */
export function mergeLabels<T extends object>(defaults: T, overrides?: Partial<T>): T {
  const merged = { ...defaults };
  for (const key of Object.keys(overrides ?? {}) as (keyof T)[]) {
    const value = overrides?.[key];
    if (value !== undefined) merged[key] = value as T[keyof T];
  }
  return merged;
}

/** Replaces `{name}` placeholders in a label template. */
export function fillLabel(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match
  );
}
