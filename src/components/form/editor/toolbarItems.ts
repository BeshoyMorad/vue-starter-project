import type { Editor } from '@tiptap/vue-3';
import type { EditorToolbarLabels } from './labels';

export interface ToolbarItem {
  id: keyof EditorToolbarLabels;
  icon: string;
  action: () => void;
  isActive?: () => boolean;
  disabled?: () => boolean;
  class?: string;
}

export function getHistoryGroup(ed: Editor): ToolbarItem[] {
  return [
    {
      id: 'undo',
      icon: 'hugeicons--undo-02',
      action: () => ed.chain().focus().undo().run(),
      disabled: () => !ed.can().undo(),
    },
    {
      id: 'redo',
      icon: 'hugeicons--redo-02',
      action: () => ed.chain().focus().redo().run(),
      disabled: () => !ed.can().redo(),
    },
  ];
}

export function getHeadingsGroup(ed: Editor): ToolbarItem[] {
  return [
    {
      id: 'paragraph',
      icon: 'hugeicons--text',
      action: () => ed.chain().focus().setParagraph().run(),
      isActive: () => ed.isActive('paragraph') && !ed.isActive('heading'),
    },
    {
      id: 'h1',
      icon: 'hugeicons--heading-01',
      action: () => ed.chain().focus().toggleHeading({ level: 1 }).run(),
      isActive: () => ed.isActive('heading', { level: 1 }),
      class: 'font-bold',
    },
    {
      id: 'h2',
      icon: 'hugeicons--heading-02',
      action: () => ed.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: () => ed.isActive('heading', { level: 2 }),
      class: 'font-bold',
    },
    {
      id: 'h3',
      icon: 'hugeicons--heading-03',
      action: () => ed.chain().focus().toggleHeading({ level: 3 }).run(),
      isActive: () => ed.isActive('heading', { level: 3 }),
      class: 'font-bold',
    },
  ];
}

export function getMarksGroup(ed: Editor): ToolbarItem[] {
  return [
    {
      id: 'bold',
      icon: 'hugeicons--text-bold',
      action: () => ed.chain().focus().toggleBold().run(),
      isActive: () => ed.isActive('bold'),
    },
    {
      id: 'italic',
      icon: 'hugeicons--text-italic',
      action: () => ed.chain().focus().toggleItalic().run(),
      isActive: () => ed.isActive('italic'),
    },
    {
      id: 'underline',
      icon: 'hugeicons--text-underline',
      action: () => ed.chain().focus().toggleUnderline().run(),
      isActive: () => ed.isActive('underline'),
    },
    {
      id: 'strike',
      icon: 'hugeicons--text-strikethrough',
      action: () => ed.chain().focus().toggleStrike().run(),
      isActive: () => ed.isActive('strike'),
    },
    {
      id: 'code',
      icon: 'hugeicons--code',
      action: () => ed.chain().focus().toggleCode().run(),
      isActive: () => ed.isActive('code'),
    },
  ];
}

export function getBlocksGroup(ed: Editor): ToolbarItem[] {
  return [
    {
      id: 'bullet-list',
      icon: 'hugeicons--left-to-right-list-bullet',
      action: () => ed.chain().focus().toggleBulletList().run(),
      isActive: () => ed.isActive('bulletList'),
    },
    {
      id: 'ordered-list',
      icon: 'hugeicons--left-to-right-list-number',
      action: () => ed.chain().focus().toggleOrderedList().run(),
      isActive: () => ed.isActive('orderedList'),
    },
    {
      id: 'blockquote',
      icon: 'hugeicons--quote-up',
      action: () => ed.chain().focus().toggleBlockquote().run(),
      isActive: () => ed.isActive('blockquote'),
    },
    {
      id: 'code-block',
      icon: 'hugeicons--code-folder',
      action: () => ed.chain().focus().toggleCodeBlock().run(),
      isActive: () => ed.isActive('codeBlock'),
    },
    {
      id: 'hr',
      icon: 'hugeicons--border-horizontal',
      action: () => ed.chain().focus().setHorizontalRule().run(),
    },
  ];
}
