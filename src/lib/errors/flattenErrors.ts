// Pure: no framework, HTTP or form library. Turns a backend validation-error object into the flat
// field-path map that form libraries expect.

/**
 * Recursively flattens nested error objects or arrays into vee-validate field paths.
 * Supports both dot notation ("wallets.0.publicAddress") and bracket notation ("wallets[0].publicAddress").
 */
export function flattenErrors(errors: unknown, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};

  if (!errors || typeof errors !== 'object') {
    return result;
  }

  for (const [key, val] of Object.entries(errors)) {
    // Skip top-level generic "message" key if it's a sibling of field errors
    if (!prefix && key === 'message' && typeof val === 'string') {
      continue;
    }

    const currentPath = prefix ? `${prefix}.${key}` : key;

    if (typeof val === 'string') {
      result[currentPath] = val;
      const bracketPath = currentPath.replace(/\.(\d+)\./g, '[$1].').replace(/\.(\d+)$/, '[$1]');
      if (bracketPath !== currentPath) {
        result[bracketPath] = val;
      }
    } else if (Array.isArray(val)) {
      const firstString = val.find((v) => typeof v === 'string');
      if (firstString) {
        result[currentPath] = firstString;
        const bracketPath = currentPath.replace(/\.(\d+)\./g, '[$1].').replace(/\.(\d+)$/, '[$1]');
        if (bracketPath !== currentPath) {
          result[bracketPath] = firstString;
        }
      }

      val.forEach((item, index) => {
        if (typeof item === 'object' && item !== null) {
          const itemPrefix = !prefix && key === 'message' ? '' : `${currentPath}.${index}`;
          Object.assign(result, flattenErrors(item, itemPrefix));
        }
      });
    } else if (typeof val === 'object' && val !== null) {
      Object.assign(result, flattenErrors(val, currentPath));
    }
  }

  return result;
}
