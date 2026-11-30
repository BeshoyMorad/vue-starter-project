import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Tailwind drops a colour class whose token does not exist, silently: the element just loses its
// colour. This fails instead, for every colour class in src/components.

const src = join(__dirname, '..');
const css = ['index.css', 'colors.css', 'token.css', 'utilities.css']
  .map((file) => readFileSync(join(__dirname, file), 'utf8'))
  .join('\n');
const tokens = new Set([...css.matchAll(/--color-([a-z0-9-]+)\s*:/g)].map((match) => match[1]));
const PALETTE =
  /^(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\d{2,3}$/;
const KEYWORDS = new Set(['white', 'black', 'transparent', 'current', 'inherit']);
// What follows these prefixes without being a colour: sizes, sides, styles, alignment...
const NOT_COLOUR =
  /^(xs|sm|md|lg|xl|\dxl|base|left|right|center|start|end|justify|none|solid|dashed|dotted|double|wrap|nowrap|ellipsis|clip|balance|pretty|cover|contain|auto|fixed|local|scroll|repeat|no-repeat|origin|opacity|x|y|t|b|l|r|s|e|inset|offset|collapse|separate|hidden|top|bottom|linecap|linejoin|width|value|gradient|linear|radial|conic|blend|size|position|attachment|\d.*|\[.*)/;
// App screens kept in components/ that the kit does not ship.
const APP_ONLY = ['card/', 'codeblock/', 'LanguageSwitcher.vue', 'ui/sidebar/'];

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(vue|ts)$/.test(name) && !name.endsWith('.spec.ts') ? [path] : [];
  });

describe('colour classes', () => {
  it('name a token that exists', () => {
    const unknown: string[] = [];
    for (const file of files(join(src, 'components'))) {
      const path = relative(join(src, 'components'), file);
      if (APP_ONLY.some((prefix) => path.startsWith(prefix))) continue;
      const text = readFileSync(file, 'utf8');
      const classes = text.matchAll(
        /(?<![\w-])(?:[a-z-]+:)*(?:bg|text|border|ring|fill|stroke|outline|divide|placeholder|from|to|via|caret|accent)-([a-z][a-z0-9-]*?)(?:\/\d+)?(?![\w-])/g
      );
      for (const [cls, colour = ''] of classes) {
        if (NOT_COLOUR.test(colour) || tokens.has(colour) || PALETTE.test(colour)) continue;
        if (!KEYWORDS.has(colour)) unknown.push(`${path}: ${cls}`);
      }
    }
    expect(unknown).toEqual([]);
  });
});
