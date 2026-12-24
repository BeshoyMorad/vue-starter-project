---
paths:
  - "src/css/**"
  - "**/*.vue"
---

# Kit styling

- Tailwind CSS v4. Prefer utility classes; `<style>` only for keyframes or a truly local exception.
- **RTL-first:** logical classes only (`ms-* me-* ps-* pe-* start-* end-* text-start text-end border-s border-e rounded-s rounded-e`). Never `ml- mr- pl- pr- left- right- text-left text-right border-l border-r rounded-l rounded-r`.
- Colours come from the tokens in `src/css/` (`--color-bg-*`, `--color-text-*`, `--color-border-*`, and the palette scales), never raw hex. A new semantic token gets both modes with `light-dark()`:

  ```css
  --color-bg-custom: light-dark(var(--color-neutral-100), var(--color-neutral-900));
  ```

- Merge classes with `cn()` from `@/utils`. Build variants with `class-variance-authority`, following `components/ui/button`.
- Button: `variant` is the colour (`default`, `danger`, `success`, `warning`) and `kind` is the shape (`fill`, `outline`, `ghost`, `link`). There is no `outline` boolean and no `ghost` or `link` variant: `<Button variant="danger" kind="outline">`.
