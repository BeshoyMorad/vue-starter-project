---
paths:
  - "**/*.vue"
  - "src/css/**"
---

# Accessibility and UX

## Accessibility (WCAG 2.2 AA)
- Native elements: `<button>` for actions, `<a href>` for navigation. Never `@click` on a `div`, `span` or `li`.
- Every interactive element has an accessible name. Icon-only buttons get an `aria-label`. Inputs get their label through the field's `label` prop (a placeholder is not a label). Images get `alt` (`alt=""` when decorative); decorative icons get `aria-hidden="true"`.
- Use the shared primitives for menus, tabs, comboboxes and dialogs; they handle roles, arrow keys, Esc and focus return.
- Never remove focus outlines: `outline-none` needs a visible `focus-visible:` style. No positive `tabindex`.
- Do not convey information by colour alone. Keep contrast at 4.5:1 for text and 3:1 for large text and UI parts. Respect `prefers-reduced-motion`.
- Layouts survive 200% zoom and 320px width. Touch targets are at least 24x24 px (prefer 44). Headings do not skip levels; each page has one `h1`.

## UX
- Every async view has loading (skeleton), empty (`EmptyPlaceholder`), error with retry (`ErrorPlaceholder`) and success states. Lists tell "no data", "no search results" and "no results for filters" apart.
- Triggers show a pending state and are disabled while pending. Success and failure always give feedback.
- Destructive actions use `ConfirmDialog` and name the affected item.
- Correct input types and `autocomplete`/`inputmode`; errors in plain language next to the field.
- One primary button per view, verb labels, the same word for the same concept. Layouts handle long text and RTL.
- Debounce search and keep search, filters and page in the URL (`urlState` of the table hooks) when users expect to share or reload them.
