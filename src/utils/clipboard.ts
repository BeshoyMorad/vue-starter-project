// Copy to and read from the system clipboard. These functions never throw: the browser can refuse
// (no permission, a page without https, no user gesture), so they answer `true` / `false` or
// `null` and the caller decides what to show. Nothing is shown from here.
//
//   if (await copyToClipboard(user.id)) success(t('common.copied'));
//   await copyToClipboard({ text: 'Plain', html: '<b>Rich</b>' });   // rich text, with a fallback
//   await copyToClipboard({ image: pngBlob });                        // an image (PNG)
//   const pasted = await readClipboardText();                         // null when not allowed

/** Several formats of the same content. Apps paste the richest one they understand. */
export interface ClipboardContent {
  text?: string;
  html?: string;
  /** A PNG image. Browsers write only PNG reliably. */
  image?: Blob;
}

/** For pages without the async clipboard API (plain http): the old hidden-textarea copy. */
function copyWithTextarea(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    // Deprecated, but still the only way to copy without the async clipboard API.
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

function toClipboardItem(content: ClipboardContent): ClipboardItem {
  const parts: Record<string, Blob> = {};
  if (content.text !== undefined)
    parts['text/plain'] = new Blob([content.text], { type: 'text/plain' });
  if (content.html !== undefined)
    parts['text/html'] = new Blob([content.html], { type: 'text/html' });
  if (content.image) parts['image/png'] = content.image;
  return new ClipboardItem(parts);
}

/** Copies text, or the formats in `content`. Resolves to whether it worked. */
export async function copyToClipboard(content: string | ClipboardContent): Promise<boolean> {
  const value = typeof content === 'string' ? { text: content } : content;
  const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard;
  const textOnly = value.html === undefined && value.image === undefined;

  try {
    if (textOnly && clipboard?.writeText) {
      await clipboard.writeText(value.text ?? '');
      return true;
    }
    if (!textOnly && clipboard?.write && typeof ClipboardItem !== 'undefined') {
      await clipboard.write([toClipboardItem(value)]);
      return true;
    }
  } catch {
    // Refused (permission, focus, format): fall through to the plain-text fallback.
  }
  return value.text !== undefined ? copyWithTextarea(value.text) : false;
}

/** The text on the clipboard, or `null` when the browser does not allow reading it. */
export async function readClipboardText(): Promise<string | null> {
  try {
    return (await navigator.clipboard.readText()) ?? null;
  } catch {
    return null;
  }
}
