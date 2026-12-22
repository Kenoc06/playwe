"use client";

import { useActionState } from "react";
import { adminInputClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { initialFormState, type FormState } from "@/modules/admin/form-state";

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  wordId: string;
  today: string;
  suggestedDate: string;
};

export function AssignWordForm({ action, wordId, today, suggestedDate }: Props) {
  const [state, formAction, pending] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={wordId} />
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Fecha del desafío
        <input
          type="date"
          name="date"
          min={today}
          defaultValue={suggestedDate}
          required
          className={`${adminInputClass} max-w-56`}
        />
        <span className="text-mute text-xs font-normal">
          Se propone el primer día libre. Los desafíos cambian a las 00:00 de Panamá.
        </span>
      </label>
      {state.error ? (
        <p role="alert" className="text-miss font-bold">
          {state.error}
        </p>
      ) : null}
      <div>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Programando…" : "Programar"}
        </button>
      </div>
    </form>
  );
}
