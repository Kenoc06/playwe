"use client";

import { useActionState } from "react";
import { initialFormState, type FormState } from "@/modules/admin/form-state";

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  wordId: string;
  label: string;
  pendingLabel: string;
  confirmMessage: string;
  danger?: boolean;
};

export function ConfirmActionForm({
  action,
  wordId,
  label,
  pendingLabel,
  confirmMessage,
  danger = false,
}: Props) {
  const [state, formAction, pending] = useActionState(action, initialFormState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
      className="flex flex-col gap-3"
    >
      <input type="hidden" name="id" value={wordId} />
      {state.error ? (
        <p role="alert" className="text-miss font-bold">
          {state.error}
        </p>
      ) : null}
      <div>
        <button
          type="submit"
          disabled={pending}
          className={`border-line rounded-2xl border-2 px-5 py-3 font-bold disabled:opacity-60 ${
            danger ? "bg-miss text-on-accent" : "bg-surface text-ink"
          }`}
        >
          {pending ? pendingLabel : label}
        </button>
      </div>
    </form>
  );
}
