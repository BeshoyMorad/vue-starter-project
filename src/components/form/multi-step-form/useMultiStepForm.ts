import { computed, ref, type Ref } from 'vue';
import { useForm, type GenericObject, type FormContext } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/yup';
import * as yup from 'yup';
import type {
  MultiStepFormOptions,
  FormPersistenceConfig,
} from '@/components/form/multi-step-form/types';
import { applyApiErrorToForm, getApiFieldErrors } from '@/utils/apiError';
import {
  loadPersistedData,
  removePersistedData,
  resolveInitialStepState,
  resolvePersistenceConfig,
  setupPersistenceWatcher,
} from './persistence';

export interface UseMultiStepFormReturn {
  /** The underlying VeeValidate form context (exposes values, errors, setFieldValue, etc.). */
  form: FormContext<GenericObject>;

  currentStep: Ref<number>;
  totalSteps: number;
  isFirstStep: Ref<boolean>;
  isLastStep: Ref<boolean>;
  progress: Ref<number>;
  completedSteps: Ref<Set<number>>;

  /** Validate current step's fields, advance if valid. Returns `true` if advanced. */
  next: () => Promise<boolean>;
  /** Move to the previous step (no validation). */
  back: () => void;
  /** Jump to an arbitrary step index. */
  goTo: (step: number) => Promise<void>;
  /**
   * Validate all steps, then call the provided `onSubmit` callback.
   * If validation fails, auto-navigates to the first step with errors.
   * Returns `true` if submission was triggered.
   */
  submit: (onSubmit: (values: GenericObject) => void | Promise<void>) => Promise<boolean>;
  /**
   * Navigates to the first step containing an active error in the form.
   */
  goToStepWithError: (errors?: Record<string, unknown>) => void;
  /**
   * Applies an API error response to form fields and navigates to the first step with an error.
   */
  handleApiError: <TValues extends GenericObject>(
    err: unknown,
    fallbackField?: Extract<keyof TValues, string>
  ) => void;
  /** Clear persisted form state from storage. */
  clearStorage: () => void;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Build a single Yup schema by merging the `fields` from every step's schema.
 */
function buildCombinedSchema(steps: MultiStepFormOptions['steps']) {
  const combinedShape = steps.reduce<Record<string, yup.Schema>>(
    (shape, step) => Object.assign(shape, step.schema.fields),
    {}
  );
  return yup.object(combinedShape);
}

/**
 * Validate only the fields that belong to a given step.
 * Returns `true` when every field is valid.
 */
async function validateStepFields(
  form: FormContext<GenericObject>,
  fields: string[]
): Promise<boolean> {
  const results = await Promise.all(fields.map((field) => form.validateField(field as never)));
  return results.every((r) => r.valid);
}

/**
 * Given the current error map, find the first step (by index) that
 * contains at least one field with an error.
 */
function findFirstStepWithError(
  options: MultiStepFormOptions,
  errors: Record<string, unknown>,
  fallback: number
): number {
  const errorFields = new Set(Object.keys(errors).filter((k) => Boolean(errors[k])));
  for (let i = 0; i < options.steps.length; i++) {
    const step = options.steps[i];
    if (step && step.fields.some((f) => errorFields.has(f))) return i;
  }
  return fallback;
}

/**
 * Validate all steps up to the target step.
 * Stops and sets currentStep to the first invalid step encountered.
 */
async function validateAndNavigateToStep(
  form: FormContext<GenericObject>,
  steps: MultiStepFormOptions['steps'],
  targetStep: number,
  currentStep: Ref<number>,
  completedSteps: Ref<Set<number>>
): Promise<void> {
  const totalSteps = steps.length;
  if (targetStep >= 0 && targetStep < totalSteps) {
    for (let i = 0; i < targetStep; i++) {
      const step = steps[i];
      if (!step) continue;
      const isValid = await validateStepFields(form, step.fields);
      if (!isValid) {
        const nextCompleted = new Set(completedSteps.value);
        for (let j = i; j < totalSteps; j++) nextCompleted.delete(j);
        completedSteps.value = nextCompleted;
        currentStep.value = i;
        return;
      }
      completedSteps.value = new Set([...completedSteps.value, i]);
    }
    currentStep.value = targetStep;
  }
}

// ─── Navigation factory ────────────────────────────────────────────────────────

// eslint-disable-next-line max-lines-per-function
function createNavigation(
  form: FormContext<GenericObject>,
  options: MultiStepFormOptions,
  currentStep: Ref<number>,
  isFirstStep: Ref<boolean>,
  isLastStep: Ref<boolean>,
  completedSteps: Ref<Set<number>>,
  persistConfig: FormPersistenceConfig | null,
  clearStorage: () => void
) {
  const { steps } = options;

  const next = async (): Promise<boolean> => {
    const currentStepDef = steps[currentStep.value];
    if (!currentStepDef) return false;
    const isValid = await validateStepFields(form, currentStepDef.fields);
    if (!isValid) return false;
    completedSteps.value = new Set([...completedSteps.value, currentStep.value]);
    if (!isLastStep.value) currentStep.value++;
    return true;
  };

  const back = (): void => {
    if (!isFirstStep.value) currentStep.value--;
  };

  const goTo = async (step: number): Promise<void> => {
    await validateAndNavigateToStep(form, steps, step, currentStep, completedSteps);
  };

  const submit = async (
    onSubmit: (values: GenericObject) => void | Promise<void>
  ): Promise<boolean> => {
    const validations = await Promise.all(
      steps.map((step) => validateStepFields(form, step.fields))
    );

    if (!validations.every(Boolean)) {
      await goTo(findFirstStepWithError(options, form.errors.value, currentStep.value));
      return false;
    }

    completedSteps.value = new Set(steps.map((_, i) => i));
    await form.handleSubmit(async (values) => {
      await onSubmit(values);
      if (persistConfig?.clearOnSubmit !== false) clearStorage();
    })();
    return true;
  };

  const goToStepWithError = (errors?: Record<string, unknown>): void => {
    const errorMap = errors ?? form.errors.value;
    const stepWithError = findFirstStepWithError(options, errorMap, currentStep.value);
    currentStep.value = stepWithError;
  };

  const handleApiError = <TValues extends GenericObject>(
    err: unknown,
    fallbackField?: Extract<keyof TValues, string>
  ): void => {
    applyApiErrorToForm(err, form.setErrors, fallbackField);
    const fieldErrors = getApiFieldErrors(err);
    if (fieldErrors) {
      goToStepWithError(fieldErrors);
    } else {
      goToStepWithError();
    }
  };

  return { next, back, goTo, submit, goToStepWithError, handleApiError };
}

export function useMultiStepForm(options: MultiStepFormOptions): UseMultiStepFormReturn {
  const { steps, initialValues, persist } = options;

  const persistConfig = resolvePersistenceConfig(persist);
  const persistedData = loadPersistedData(persistConfig);
  const effectiveInitialValues = { ...initialValues, ...(persistedData?.values ?? {}) };

  const form = useForm<GenericObject>({
    validationSchema: toTypedSchema(buildCombinedSchema(steps)),
    initialValues: effectiveInitialValues,
    keepValuesOnUnmount: true,
  });

  const { initialStep, initialCompleted } = resolveInitialStepState(
    persistConfig,
    persistedData?.step,
    steps,
    effectiveInitialValues
  );

  const currentStep = ref(initialStep);
  const completedSteps = ref<Set<number>>(initialCompleted);
  const totalSteps = steps.length;

  const isFirstStep = computed(() => currentStep.value === 0);
  const isLastStep = computed(() => currentStep.value === totalSteps - 1);
  const progress = computed(() => Math.round(((currentStep.value + 1) / totalSteps) * 100));

  const clearStorage = (): void => {
    removePersistedData(persistConfig);
  };

  const navigation = createNavigation(
    form,
    options,
    currentStep,
    isFirstStep,
    isLastStep,
    completedSteps,
    persistConfig,
    clearStorage
  );

  setupPersistenceWatcher(persistConfig, form, currentStep);

  return {
    form,
    currentStep,
    totalSteps,
    isFirstStep,
    isLastStep,
    progress,
    completedSteps,
    ...navigation,
    clearStorage,
  };
}
