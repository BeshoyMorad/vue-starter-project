// Built-in placeholder pictures as inline SVG, so the kit needs no image files.

const icon =
  '<path d="M4 16l4-4 3 3 4-5 5 6" /><circle cx="9" cy="8" r="1.5" /><rect x="3" y="4" width="18" height="16" rx="2" />';

const toDataUri = (background: string, stroke: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="${background}" />` +
      `<g fill="none" stroke="${stroke}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${icon}</g></svg>`
  )}`;

export const LIGHT_PLACEHOLDER = toDataUri('#f3f4f6', '#9ca3af');
export const DARK_PLACEHOLDER = toDataUri('#27272a', '#71717a');
