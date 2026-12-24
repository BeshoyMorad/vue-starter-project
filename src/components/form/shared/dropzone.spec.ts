import { describe, it, expect } from 'vitest';
import { dragHasFiles, dragLooksAcceptable, intakeFiles } from './dropzone';
import { dropzoneState } from './dropzoneStyles';
import { defaultFileUploadLabels } from '@/components/form/file-upload/labels';

const file = (name: string, type = 'image/png', bytes = 1) =>
  new File([new Uint8Array(bytes)], name, { type });
const base = {
  maxSizeMb: 1,
  allowedTypes: ['image/png', 'image/jpeg'],
  messages: defaultFileUploadLabels,
};

describe('dragHasFiles', () => {
  it('is true only when the drag carries files', () => {
    expect(dragHasFiles({ dataTransfer: { types: ['Files'] } } as unknown as DragEvent)).toBe(true);
    expect(dragHasFiles({ dataTransfer: { types: ['text/plain'] } } as unknown as DragEvent)).toBe(
      false
    );
    expect(dragHasFiles({ dataTransfer: null } as DragEvent)).toBe(false);
  });
});

describe('dragLooksAcceptable', () => {
  const items = (...types: string[]) => types.map((type) => ({ kind: 'file' as const, type }));

  it('passes allowed types and unknown types (checked again on drop)', () => {
    expect(dragLooksAcceptable(items('image/png'), base.allowedTypes)).toBe(true);
    expect(dragLooksAcceptable(items(''), base.allowedTypes)).toBe(true);
    expect(dragLooksAcceptable(undefined, base.allowedTypes)).toBe(true);
  });

  it('rejects when any dragged file has a type that is not allowed', () => {
    expect(dragLooksAcceptable(items('image/png', 'application/pdf'), base.allowedTypes)).toBe(
      false
    );
  });
});

describe('intakeFiles', () => {
  it('accepts valid files', () => {
    const r = intakeFiles([file('a.png'), file('b.jpg', 'image/jpeg')], base);
    expect(r.accepted).toHaveLength(2);
    expect(r.errors).toEqual([]);
  });

  it('reports a wrong type and a too large file, and keeps the rest', () => {
    const r = intakeFiles(
      [
        file('a.png'),
        file('b.pdf', 'application/pdf'),
        file('big.png', 'image/png', 2 * 1024 * 1024),
      ],
      base
    );
    expect(r.accepted.map((f) => f.name)).toEqual(['a.png']);
    expect(r.errors).toHaveLength(2);
  });

  it('takes only the free slots and says so', () => {
    const r = intakeFiles([file('a.png'), file('b.png'), file('c.png')], {
      ...base,
      existing: 1,
      maxFiles: 2,
    });
    expect(r.accepted.map((f) => f.name)).toEqual(['a.png']);
    expect(r.errors).toEqual([defaultFileUploadLabels.remainingSlots.replace('{count}', '1')]);
  });

  it('takes nothing when the field is full', () => {
    const r = intakeFiles([file('a.png')], { ...base, existing: 2, maxFiles: 2 });
    expect(r.accepted).toEqual([]);
    expect(r.errors).toEqual([defaultFileUploadLabels.maxFiles.replace('{max}', '2')]);
  });
});

describe('dropzoneState', () => {
  it('maps the drag flags, and a disabled field never shows a drag', () => {
    expect(dropzoneState({ isDragging: false, isRejected: false })).toBe('idle');
    expect(dropzoneState({ isDragging: true, isRejected: false })).toBe('active');
    expect(dropzoneState({ isDragging: true, isRejected: true })).toBe('reject');
    expect(dropzoneState({ isDragging: true, isRejected: false, disabled: true })).toBe('idle');
  });
});
