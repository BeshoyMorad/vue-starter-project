export interface EditorToolbarLabels {
  undo: string;
  redo: string;
  paragraph: string;
  h1: string;
  h2: string;
  h3: string;
  bold: string;
  italic: string;
  underline: string;
  strike: string;
  code: string;
  'bullet-list': string;
  'ordered-list': string;
  blockquote: string;
  'code-block': string;
  hr: string;
  link: string;
  linkTitle: string;
  linkApply: string;
  linkRemove: string;
  clearFormatting: string;
}

export const defaultEditorToolbarLabels: EditorToolbarLabels = {
  undo: 'Undo (Ctrl+Z)',
  redo: 'Redo (Ctrl+Y)',
  paragraph: 'Paragraph',
  h1: 'Heading 1',
  h2: 'Heading 2',
  h3: 'Heading 3',
  bold: 'Bold (Ctrl+B)',
  italic: 'Italic (Ctrl+I)',
  underline: 'Underline (Ctrl+U)',
  strike: 'Strikethrough',
  code: 'Inline Code',
  'bullet-list': 'Bullet List',
  'ordered-list': 'Numbered List',
  blockquote: 'Quote',
  'code-block': 'Code Block',
  hr: 'Horizontal Line',
  link: 'Link',
  linkTitle: 'Insert or Edit Link',
  linkApply: 'Apply',
  linkRemove: 'Remove',
  clearFormatting: 'Clear Formatting',
};
