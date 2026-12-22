"use client";

import { useActionState } from "react";
import { adminInputClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { initialFormState, type FormState } from "@/modules/admin/form-state";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/** Edita un valor de una lista cerrada: texto oficial y, si aplica, su forma femenina. */
export function OptionEditForm({
  action,
  value,
  feminineValue,
  showFeminine,
  locked,
}: {
  action: Action;
  value: string;
  feminineValue: string | null;
  showFeminine: boolean;
  locked: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input
        name="value"
        defaultValue={value}
        aria-label="Valor"
        disabled={locked}
        maxLength={80}
        className={`${adminInputClass} min-w-40 flex-1 py-2`}
      />
      {showFeminine ? (
        <input
          name="feminine_value"
          defaultValue={feminineValue ?? ""}
          aria-label="Forma femenina"
          placeholder="Forma femenina"
          disabled={locked}
          maxLength={80}
          className={`${adminInputClass} min-w-40 flex-1 py-2`}
        />
      ) : null}
      {locked ? null : (
        <button
          type="submit"
          disabled={pending}
          className="border-line rounded-xl border-2 px-3 py-2 text-sm font-bold"
        >
          {pending ? "…" : "Guardar"}
        </button>
      )}
      {state.error ? (
        <p role="alert" className="text-miss w-full text-sm font-bold">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

export function OptionDeleteForm({ action, value }: { action: Action; value: string }) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`¿Eliminar "${value}" de la lista?`)) event.preventDefault();
      }}
      className="flex flex-col items-end gap-1"
    >
      <button type="submit" disabled={pending} className="text-miss text-sm font-bold underline">
        {pending ? "Eliminando…" : "Eliminar"}
      </button>
      {state.error ? (
        <p role="alert" className="text-miss text-sm font-bold">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

export function OptionAddForm({ action, showFeminine }: { action: Action; showFeminine: boolean }) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input
        name="value"
        placeholder="Valor nuevo"
        aria-label="Valor nuevo"
        maxLength={80}
        required
        className={`${adminInputClass} min-w-40 flex-1 py-2`}
      />
      {showFeminine ? (
        <input
          name="feminine_value"
          placeholder="Forma femenina (opcional)"
          aria-label="Forma femenina"
          maxLength={80}
          className={`${adminInputClass} min-w-40 flex-1 py-2`}
        />
      ) : null}
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Añadiendo…" : "Añadir"}
      </button>
      {state.error ? (
        <p role="alert" className="text-miss w-full text-sm font-bold">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
