import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { VNode } from 'vue';
import { toast } from 'vue-sonner';
import { defaultToastLabels, error, info, notify, setToastLabels, success, warn } from './toast';

vi.mock('vue-sonner', () => ({
  toast: { info: vi.fn(), success: vi.fn(), warning: vi.fn(), error: vi.fn() },
}));

interface ToastCall {
  content: VNode;
  options: { icon: VNode; class: string; duration?: number };
}

const lastCall = (method: unknown): ToastCall => {
  const call = vi.mocked(method as typeof toast.info).mock.lastCall;
  if (!call) throw new Error('toast was not called');
  return { content: call[0] as VNode, options: call[1] as unknown as ToastCall['options'] };
};

const props = (vnode: VNode) => vnode.props as Record<string, unknown>;

beforeEach(() => vi.clearAllMocks());
afterEach(() => setToastLabels(() => defaultToastLabels));

describe('toast', () => {
  it('shows messages with no setup at all', () => {
    success('Saved');

    expect(props(lastCall(toast.success).content)).toMatchObject({
      title: 'Success',
      body: 'Saved',
    });
  });

  it.each([
    ['info', toast.info, 'Info', 'Information'],
    ['success', toast.success, 'Success', 'Success'],
    ['warn', toast.warning, 'Warning', 'Warning'],
    ['error', toast.error, 'Error', 'An error occurred'],
  ] as const)('%s uses its sonner method and English defaults', (variant, method, title, body) => {
    notify(variant);

    expect(props(lastCall(method).content)).toMatchObject({ title, body });
  });

  it('the helpers pass their text through', () => {
    info('Heads up', 'Something happened');
    error('Failed');
    warn('Careful');

    expect(props(lastCall(toast.info).content)).toMatchObject({
      title: 'Heads up',
      body: 'Something happened',
    });
    expect(props(lastCall(toast.error).content).body).toBe('Failed');
    expect(props(lastCall(toast.warning).content).body).toBe('Careful');
  });

  it('translated labels replace the defaults, read at the time each message is shown', () => {
    let language = 'en';
    setToastLabels(() => ({
      ...defaultToastLabels,
      warn: { title: `${language}-title`, body: `${language}-body` },
    }));

    notify('warn');
    language = 'ar';
    notify('warn', { title: 'Own' });

    expect(props(lastCall(toast.warning).content)).toMatchObject({ title: 'Own', body: 'ar-body' });
  });

  it('falls back to the defaults for empty strings', () => {
    notify('error', { title: '', body: '' });

    expect(props(lastCall(toast.error).content)).toMatchObject({
      title: 'Error',
      body: 'An error occurred',
    });
  });

  it('passes the duration to sonner and to the card', () => {
    notify('info', { duration: 8000 });

    const { content, options } = lastCall(toast.info);
    expect(props(content).duration).toBe(8000);
    expect(options.duration).toBe(8000);
  });

  it('is clickable only when there is an action', () => {
    const action = vi.fn();
    info(undefined, undefined, action);
    expect(props(lastCall(toast.info).content).onClick).toBe(action);
    expect(lastCall(toast.info).options.class).toBe('cursor-pointer');

    notify('info');
    expect(lastCall(toast.info).options.class).toBe('');
  });

  it('shows the icon of the variant', () => {
    notify('error');

    expect(props(lastCall(toast.error).options.icon).icon).toBe('hugeicons--cancel-circle');
  });
});
