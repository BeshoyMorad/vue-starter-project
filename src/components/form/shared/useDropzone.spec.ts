import { describe, it, expect, vi } from 'vitest';
import { useDropzone } from './useDropzone';

const dragEvent = (types: string[] = ['Files'], files: File[] = [], items: unknown[] = []) =>
  ({
    dataTransfer: { types, files, items, dropEffect: 'none' },
    preventDefault: vi.fn(),
  }) as unknown as DragEvent;

const png = new File(['x'], 'a.png', { type: 'image/png' });

describe('useDropzone', () => {
  it('stays active until the pointer leaves every child (depth counter)', () => {
    const dz = useDropzone({ onDrop: vi.fn() });
    dz.bindings.onDragenter(dragEvent());
    dz.bindings.onDragenter(dragEvent()); // entering a child
    dz.bindings.onDragleave(dragEvent()); // leaving the child
    expect(dz.state.value).toBe('active');
    dz.bindings.onDragleave(dragEvent());
    expect(dz.state.value).toBe('idle');
  });

  it('ignores drags that carry no files', () => {
    const dz = useDropzone({ onDrop: vi.fn() });
    dz.bindings.onDragenter(dragEvent(['text/plain']));
    expect(dz.isDragging.value).toBe(false);
  });

  it('shows reject for a type that is not allowed and sets dropEffect none', () => {
    const dz = useDropzone({ allowedTypes: ['image/png'], onDrop: vi.fn() });
    const enter = dragEvent(['Files'], [], [{ kind: 'file', type: 'application/pdf' }]);
    dz.bindings.onDragenter(enter);
    expect(dz.state.value).toBe('reject');
    const over = dragEvent(['Files'], [], []);
    dz.bindings.onDragover(over);
    expect(over.dataTransfer?.dropEffect).toBe('none');
  });

  it('hands the files to onDrop and resets', () => {
    const onDrop = vi.fn();
    const dz = useDropzone({ onDrop });
    dz.bindings.onDragenter(dragEvent());
    const drop = dragEvent(['Files'], [png]);
    dz.bindings.onDrop(drop);
    expect(onDrop).toHaveBeenCalledWith([png]);
    expect(drop.preventDefault).toHaveBeenCalled();
    expect(dz.state.value).toBe('idle');
  });

  it('keeps only maxPerDrop files', () => {
    const onDrop = vi.fn();
    const dz = useDropzone({ maxPerDrop: 1, onDrop });
    dz.bindings.onDrop(dragEvent(['Files'], [png, new File(['y'], 'b.png')]));
    expect(onDrop).toHaveBeenCalledWith([png]);
  });

  it('does nothing while disabled', () => {
    const onDrop = vi.fn();
    const dz = useDropzone({ disabled: true, onDrop });
    dz.bindings.onDragenter(dragEvent());
    expect(dz.state.value).toBe('idle');
    dz.bindings.onDrop(dragEvent(['Files'], [png]));
    expect(onDrop).not.toHaveBeenCalled();
  });
});
