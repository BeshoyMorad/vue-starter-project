import { watch, type Ref } from 'vue';
import type { GenericObject, FormContext } from 'vee-validate';
import type {
  MultiStepFormOptions,
  FormPersistenceConfig,
  StorageType,
} from '@/components/form/multi-step-form/types';
import { isMediaValue } from '@/utils/media';

// Saving and restoring a multi-step form (values and current step) in session or local storage.
// Only what `useMultiStepForm` needs: change the storage rules here without touching the form logic.

// ─── Persistence Helpers ───────────────────────────────────────────────────────

export function resolvePersistenceConfig(
  persist?: string | FormPersistenceConfig
): FormPersistenceConfig | null {
  if (!persist) return null;
  if (typeof persist === 'string') {
    return { key: persist, storage: 'session', persistStep: true, clearOnSubmit: true };
  }
  return { storage: 'session', persistStep: true, clearOnSubmit: true, ...persist };
}

function getStorage(storageType: StorageType = 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return storageType === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function sanitizeForStorage(val: unknown): unknown {
  if (val === null || val === undefined) return val;
  if (typeof val === 'function' || typeof val === 'symbol') return undefined;
  if (typeof val !== 'object') return val;

  if (typeof File !== 'undefined' && val instanceof File) return undefined;
  if (typeof Blob !== 'undefined' && val instanceof Blob) return undefined;
  if (typeof FileList !== 'undefined' && val instanceof FileList) return undefined;

  if (isMediaValue(val)) {
    if (val.mediaId || (val.initialUrl && !val.wasRemoved)) {
      return {
        ...val,
        file: null,
        tempUrl: '',
      };
    }
    return undefined;
  }

  if (Array.isArray(val)) {
    return val.map(sanitizeForStorage).filter((item) => item !== undefined);
  }

  const result: Record<string, unknown> = {};
  for (const [key, propVal] of Object.entries(val as Record<string, unknown>)) {
    const sanitized = sanitizeForStorage(propVal);
    if (sanitized !== undefined) result[key] = sanitized;
  }
  return result;
}

export function loadPersistedData(config: FormPersistenceConfig | null): {
  values?: GenericObject;
  step?: number;
} | null {
  if (!config?.key) return null;
  const storage = getStorage(config.storage);
  if (!storage) return null;

  try {
    const raw = storage.getItem(config.key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
}

function saveToStorage(
  config: FormPersistenceConfig | null,
  values: GenericObject,
  step: number
): void {
  if (!config?.key) return;
  const storage = getStorage(config.storage);
  if (!storage) return;

  try {
    let valuesToSave = { ...values };
    if (config.excludeFields?.length) {
      for (const field of config.excludeFields) delete valuesToSave[field];
    }
    if (config.beforeSave) valuesToSave = config.beforeSave(valuesToSave);

    const sanitizedValues = sanitizeForStorage(valuesToSave) as GenericObject;
    const payload: { values: GenericObject; step?: number } = { values: sanitizedValues ?? {} };
    if (config.persistStep) payload.step = step;

    storage.setItem(config.key, JSON.stringify(payload));
  } catch {
    // Ignore storage write errors (e.g. quota exceeded)
  }
}

export function removePersistedData(config: FormPersistenceConfig | null): void {
  if (!config?.key) return;
  const storage = getStorage(config.storage);
  if (!storage) return;
  try {
    storage.removeItem(config.key);
  } catch {
    // Ignore storage removal errors
  }
}

export function setupPersistenceWatcher(
  config: FormPersistenceConfig | null,
  form: FormContext<GenericObject>,
  currentStep: Ref<number>
): void {
  if (!config) return;
  watch(
    [() => form.values, () => currentStep.value],
    ([newValues, newStep]) => {
      saveToStorage(config, newValues, newStep);
    },
    { deep: true }
  );
}

export function resolveInitialStepState(
  config: FormPersistenceConfig | null,
  persistedStep: number | undefined,
  steps: MultiStepFormOptions['steps'],
  values: GenericObject
): { initialStep: number; initialCompleted: Set<number> } {
  const completed = new Set<number>();

  if (
    !config?.persistStep ||
    typeof persistedStep !== 'number' ||
    persistedStep <= 0 ||
    persistedStep >= steps.length
  ) {
    return { initialStep: 0, initialCompleted: completed };
  }

  let activeStep = 0;
  for (let i = 0; i < persistedStep; i++) {
    const step = steps[i];
    if (!step) break;
    const isStepValid = step.schema.isValidSync(values);
    if (!isStepValid) {
      return { initialStep: i, initialCompleted: completed };
    }
    completed.add(i);
    activeStep = i + 1;
  }

  return { initialStep: activeStep, initialCompleted: completed };
}
