import { describe, it, expect, vi, afterEach } from 'vitest';
import { copyToClipboard, readClipboardText } from './clipboard';

const setClipboard = (clipboard: Partial<Clipboard> | undefined) =>
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });

const execCommand = vi.fn(() => true);
Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });

afterEach(() => {
  setClipboard(undefined);
  vi.unstubAllGlobals();
  execCommand.mockClear();
  execCommand.mockReturnValue(true);
});

describe('copyToClipboard', () => {
  it('copies text with the clipboard API', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    setClipboard({ writeText });

    expect(await copyToClipboard('abc')).toBe(true);
    expect(writeText).toHaveBeenCalledWith('abc');
  });

  it('falls back to the old copy on a page without the clipboard API (plain http)', async () => {
    expect(await copyToClipboard('abc')).toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('answers false instead of throwing when the browser refuses everything', async () => {
    setClipboard({ writeText: () => Promise.reject(new Error('NotAllowedError')) });
    execCommand.mockReturnValue(false);

    expect(await copyToClipboard('abc')).toBe(false);
  });

  it('writes rich content as one clipboard item with every format', async () => {
    const write = vi.fn(() => Promise.resolve());
    setClipboard({ write });
    vi.stubGlobal(
      'ClipboardItem',
      class {
        parts: Record<string, Blob>;
        constructor(parts: Record<string, Blob>) {
          this.parts = parts;
        }
      }
    );

    expect(await copyToClipboard({ text: 'Plain', html: '<b>Rich</b>' })).toBe(true);
    const [[items]] = write.mock.calls as unknown as [[{ parts: Record<string, Blob> }[]]];
    expect(Object.keys(items[0]?.parts ?? {})).toEqual(['text/plain', 'text/html']);
  });

  it('copies the plain text when rich content is refused', async () => {
    setClipboard({ write: () => Promise.reject(new Error('NotAllowedError')) });

    expect(await copyToClipboard({ text: 'Plain', html: '<b>Rich</b>' })).toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
  });
});

describe('readClipboardText', () => {
  it('returns the text, or null when reading is not allowed', async () => {
    setClipboard({ readText: () => Promise.resolve('pasted') });
    expect(await readClipboardText()).toBe('pasted');

    setClipboard({ readText: () => Promise.reject(new Error('NotAllowedError')) });
    expect(await readClipboardText()).toBeNull();
  });
});
