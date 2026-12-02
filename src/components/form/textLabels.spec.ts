import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { flushPromises, type VueWrapper } from '@vue/test-utils';
import { Editor } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import i18n, { loadLocaleMessages } from '@/locales';
import type { MediaValue } from '@/types/media';
import { mountWithProviders } from '@/tests/setup';
import { validateFile } from './shared';
import BaseFileUpload from './file-upload/BaseFileUpload.vue';
import BaseImageUpload from './image-upload/BaseImageUpload.vue';
import BaseInputColor from './input-color/BaseInputColor.vue';
import BasePhoneInput from './phone/BasePhoneInput.vue';
import EditorToolbar from './editor/EditorToolbar.vue';
import StepIndicator from './multi-step-form/StepIndicator.vue';
import ColorPopoverContent from './input-color/ColorPopoverContent.vue';
import ImageCropperDialog from './image-upload/ImageCropperDialog.vue';
import { defaultInputColorLabels } from './input-color/labels';
import { Combobox } from '@/components/ui/combobox';
import BaseInfiniteScrollSelect from './infinite-scroll-select/BaseInfiniteScrollSelect.vue';
import { displayName } from './shared';

// Text that lives in templates and script strings: defaults stay English, overrides reach the DOM.

const mounted: VueWrapper[] = [];
const mount = (component: unknown, props: Record<string, unknown>) => {
  const wrapper = mountWithProviders(component as never, {
    props,
    global: { plugins: [i18n] },
    attachTo: document.body,
  });
  mounted.push(wrapper as unknown as VueWrapper);
  return wrapper;
};

beforeAll(async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  await loadLocaleMessages('en');
  (i18n.global.locale as { value: string }).value = 'en';
});

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
});

const file = (name: string, size: number, type = 'image/png') => {
  const value = new File(['x'], name, { type });
  Object.defineProperty(value, 'size', { value: size });
  return value;
};

describe('validateFile messages', () => {
  const options = { maxSizeMb: 1, allowedTypes: ['image/png'] };

  it('returns the English defaults', () => {
    expect(validateFile(file('a<b.png', 1), options)).toContain('invalid characters');
    expect(validateFile(file('big.png', 2 * 1024 * 1024), options)).toBe(
      'File "big.png" exceeds the 1MB limit.'
    );
    expect(validateFile(file('a.txt', 1, 'text/plain'), options)).toBe(
      'File "a.txt" has an invalid file type.'
    );
    expect(validateFile(file('a.png', 1), options)).toBeNull();
  });

  it('uses the given messages with their placeholders', () => {
    const messages = {
      invalidName: 'اسم',
      tooLarge: '{name} أكبر من {max}',
      invalidType: 'نوع {name}',
    };
    expect(validateFile(file('a<b.png', 1), { ...options, messages })).toBe('اسم');
    expect(validateFile(file('big.png', 2 * 1024 * 1024), { ...options, messages })).toBe(
      'big.png أكبر من 1'
    );
    expect(validateFile(file('a.txt', 1, 'text/plain'), { ...options, messages })).toBe(
      'نوع a.txt'
    );
  });
});

describe('upload hints', () => {
  it('BaseFileUpload', () => {
    const base = { testId: 'fu', allowedTypes: ['image/png', 'image/jpeg'], maxSizeMb: 3 };
    expect(mount(BaseFileUpload, base).text()).toContain(
      'Allowed file types: png, and jpeg. Max 3MB per file.'
    );
    const labels = { allowedTypes: 'الأنواع {others} و{last}', maxSizePerFile: 'حتى {max}' };
    expect(mount(BaseFileUpload, { ...base, labels }).text()).toContain('الأنواع png وjpeg حتى 3');
  });

  it('BaseImageUpload', () => {
    const base = { testId: 'iu', allowedTypes: ['image/png', 'image/jpeg'], maxSizeMb: 3 };
    expect(mount(BaseImageUpload, base).text()).toContain(
      'Allowed file types: png, and jpeg. Max 3MB.'
    );
    const labels = { allowedTypes: 'الأنواع {others} و{last}', maxSize: 'حتى {max}' };
    expect(mount(BaseImageUpload, { ...base, labels }).text()).toContain('الأنواع png وjpeg حتى 3');
    expect(
      mount(BaseImageUpload, {
        ...base,
        allowedTypes: ['image/png'],
        labels: { allowedType: 'نوع {type}' },
      }).text()
    ).toContain('نوع png');
  });
});

describe('BaseInputColor labels', () => {
  const titles = (wrapper: ReturnType<typeof mount>) =>
    wrapper.findAll('[title]').map((node) => node.attributes('title'));

  it('uses English defaults per variant', () => {
    const props = { modelValue: '#ff0000' };
    expect(titles(mount(BaseInputColor, props))).toContain('Copy color hex');
    expect(titles(mount(BaseInputColor, { ...props, variant: 'wheel' }))).toEqual(
      expect.arrayContaining(['Choose color', 'Selected color: #ff0000'])
    );
    expect(titles(mount(BaseInputColor, { ...props, variant: 'swatch' }))).toContain(
      'Current color: #ff0000'
    );
  });

  it('uses the given labels per variant', () => {
    const labels = {
      copyHex: 'نسخ',
      chooseColor: 'اختر',
      selectedColor: 'المحدد {color}',
      currentColor: 'الحالي {color}',
      openPalette: 'لوحة',
    };
    const props = { modelValue: '#ff0000', labels };
    expect(titles(mount(BaseInputColor, props))).toContain('نسخ');
    const wheel = mount(BaseInputColor, { ...props, variant: 'wheel' });
    expect(titles(wheel)).toEqual(expect.arrayContaining(['اختر', 'المحدد #ff0000']));
    expect(wheel.text()).toContain('اختر');
    const swatch = mount(BaseInputColor, { ...props, variant: 'swatch' });
    expect(titles(swatch)).toContain('الحالي #ff0000');
    expect(swatch.text()).toContain('لوحة');
  });
});

describe('BasePhoneInput labels', () => {
  const base = { modelValue: '+15551234567', showClear: true };

  it('labels the clear button', () => {
    expect(mount(BasePhoneInput, base).find('[aria-label]').attributes('aria-label')).toBe(
      'Clear phone number'
    );
    expect(
      mount(BasePhoneInput, { ...base, labels: { clear: 'مسح' } })
        .find('[aria-label]')
        .attributes('aria-label')
    ).toBe('مسح');
  });
});

describe('StepIndicator step label', () => {
  const props = {
    testId: 's',
    steps: [{ title: 'Account' }],
    currentStep: 0,
    completedSteps: new Set<number>(),
  };

  it('defaults to English and accepts a template', () => {
    expect(mount(StepIndicator, props).find('button').attributes('aria-label')).toBe(
      'Step 1: Account'
    );
    expect(
      mount(StepIndicator, { ...props, stepLabel: 'الخطوة {number}: {title}' })
        .find('button')
        .attributes('aria-label')
    ).toBe('الخطوة 1: Account');
  });
});

describe('EditorToolbar labels', () => {
  const createEditor = () => new Editor({ extensions: [StarterKit] });
  const popoverText = async (labels?: Record<string, string>) => {
    const editor = createEditor();
    const wrapper = mount(EditorToolbar, { editor, testId: 'ed', labels });
    await wrapper.find('[data-test-id="ed-link-btn"]').trigger('click');
    await flushPromises();
    editor.destroy();
    return document.body.textContent ?? '';
  };

  it('uses English defaults in the link popover', async () => {
    const text = await popoverText();
    expect(text).toContain('Insert or Edit Link');
    expect(text).toContain('Apply');
  });

  it('uses the given labels', async () => {
    const text = await popoverText({ linkTitle: 'إدراج رابط', linkApply: 'تطبيق' });
    expect(text).toContain('إدراج رابط');
    expect(text).toContain('تطبيق');
  });
});

describe('Combobox chip remove label', () => {
  it('fills the label template', async () => {
    const options = [{ label: 'One', value: 1 }];
    const mountChips = (removeLabel?: string) =>
      mount(Combobox, {
        options,
        multiple: true,
        modelValue: [1],
        optionLabel: 'label',
        optionValue: 'value',
        ...(removeLabel ? { removeLabel } : {}),
      });

    expect(mountChips().html()).toContain('aria-label="Remove One"');
    expect(mountChips('حذف {label}').html()).toContain('aria-label="حذف One"');
  });
});

describe('image upload and color popover text', () => {
  it('BaseImageUpload shows the upload button label', () => {
    const base = { testId: 'iu' };
    expect(mount(BaseImageUpload, base).text()).toContain('Upload Photo');
    expect(mount(BaseImageUpload, { ...base, labels: { upload: 'رفع صورة' } }).text()).toContain(
      'رفع صورة'
    );
  });

  it('ImageCropperDialog buttons', async () => {
    const props = { visible: true, image: null };
    mount(ImageCropperDialog, props);
    await flushPromises();
    expect(document.body.textContent).toContain('Apply Crop');
    mounted.splice(0).forEach((wrapper) => wrapper.unmount());

    mount(ImageCropperDialog, { ...props, cancelLabel: 'إلغاء', applyLabel: 'تطبيق القص' });
    await flushPromises();
    expect(document.body.textContent).toContain('إلغاء');
    expect(document.body.textContent).toContain('تطبيق القص');
  });

  it('ColorPopoverContent presets heading', () => {
    const props = {
      color: '#ff0000',
      rgbDisplay: 'rgb(255, 0, 0)',
      presets: ['#ff0000'],
      testId: 'c',
      isCopied: false,
    };
    expect(
      mount(ColorPopoverContent, { ...props, labels: defaultInputColorLabels }).text()
    ).toContain('Presets');
    expect(
      mount(ColorPopoverContent, {
        ...props,
        labels: { ...defaultInputColorLabels, presets: 'ألوان' },
      }).text()
    ).toContain('ألوان');
  });
});

describe('nameless files', () => {
  const nameless: MediaValue = {
    file: null,
    tempUrl: '',
    mediaId: null,
    initialUrl: null,
    isChanged: false,
    wasRemoved: false,
  };

  it('displayName returns the fallback it is given', () => {
    expect(displayName(nameless, 'File')).toBe('File');
    expect(displayName(nameless, 'ملف')).toBe('ملف');
    expect(displayName({ ...nameless, fileName: 'a.png' }, 'ملف')).toBe('a.png');
  });

  it('BaseFileUpload shows the fallbackName label', () => {
    const props = { testId: 'fu', modelValue: [nameless] };
    expect(mount(BaseFileUpload, props).find('[data-test-id="fu-item-0"]').text()).toContain(
      'File'
    );
    expect(
      mount(BaseFileUpload, { ...props, labels: { fallbackName: 'ملف' } })
        .find('[data-test-id="fu-item-0"]')
        .text()
    ).toContain('ملف');
  });
});

describe('BaseInfiniteScrollSelect passes its labels to the combobox', () => {
  it('uses clearLabel and removeLabel', () => {
    const wrapper = mount(BaseInfiniteScrollSelect, {
      testId: 'sel',
      endpoint: 'users',
      queryKey: ['users'],
      multiple: true,
      modelValue: [1],
      optionLabel: 'name',
      initialOptions: [{ id: 1, name: 'One' }],
      clearLabel: 'مسح',
      removeLabel: 'إزالة {label}',
    });

    expect(wrapper.html()).toContain('aria-label="مسح"');
    expect(wrapper.html()).toContain('aria-label="إزالة One"');
  });
});
