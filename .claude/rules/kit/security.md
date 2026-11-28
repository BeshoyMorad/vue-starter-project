---
paths:
  - "**/*.vue"
  - "**/*.ts"
---

# Security

- No `v-html`, `innerHTML`, `insertAdjacentHTML`, `eval` or `new Function` with unsanitized data. The kit ships no HTML sanitizer: rendering stored rich text (the `Editor` output) needs one, so ask before adding the package.
- `target="_blank"` always has `rel="noopener noreferrer"` (`openExternalLink` from `@/utils/openExternalLink` does this).
- Validate redirect targets as internal paths before navigating, and the protocol of URLs built from user or API data (no `javascript:`).
- No secrets in source or fixtures. Everything `VITE_*` ships to the browser.
- Never log or toast request or response objects, put tokens or personal data in URLs, or show raw server error text (use `@/utils/apiError`).
- Client-side validation is UX, not security: the backend checks again.
- New dependencies need a reason: no package for one helper, none that duplicates an existing one.
