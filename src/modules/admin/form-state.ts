export type FormState = {
  error: string | null;
  fieldErrors: Record<string, string[]>;
  /** Valores escritos, para repintar el formulario si hay un error. */
  values?: Record<string, string>;
};

export const initialFormState: FormState = { error: null, fieldErrors: {} };
