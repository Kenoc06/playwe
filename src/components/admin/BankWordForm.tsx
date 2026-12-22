"use client";

import Link from "next/link";
import { useActionState } from "react";
import { adminInputClass, adminLabelClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { initialFormState, type FormState } from "@/modules/admin/form-state";

export type BankWordFormValues = {
  word: string;
  clue: string;
  reference: string;
  status: "draft" | "reviewed";
};

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  initial: BankWordFormValues;
  submitLabel: string;
  cancelHref: string;
  /** Id de la palabra al editar. */
  bankWordId?: string;
  /** Si viene, el texto de la palabra no se puede cambiar (la usa algún crucigrama). */
  wordLockedReason?: string | null;
};

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages || messages.length === 0) return null;
  return (
    <span role="alert" className="text-miss text-sm font-bold">
      {messages.join(" ")}
    </span>
  );
}

export function BankWordForm({
  action,
  initial,
  submitLabel,
  cancelHref,
  bankWordId,
  wordLockedReason,
}: Props) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const v = state.values;
  const text = (key: keyof BankWordFormValues) => (v ? (v[key] ?? "") : initial[key]);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {bankWordId ? <input type="hidden" name="id" value={bankWordId} /> : null}

      <label className={adminLabelClass}>
        Palabra
        <input
          name="word"
          defaultValue={text("word")}
          readOnly={!!wordLockedReason}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={14}
          required
          className={`${adminInputClass} font-display text-2xl tracking-widest uppercase ${wordLockedReason ? "opacity-60" : ""}`}
        />
        <span className="text-mute text-sm font-normal">
          {wordLockedReason ?? "3 a 12 letras, solo A-Z y Ñ. Las tildes se quitan solas."}
        </span>
        <FieldError messages={state.fieldErrors.word} />
      </label>

      <label className={adminLabelClass}>
        Adivinanza
        <textarea
          name="clue"
          defaultValue={text("clue")}
          rows={3}
          maxLength={300}
          required
          className={adminInputClass}
        />
        <FieldError messages={state.fieldErrors.clue} />
      </label>

      <label className={adminLabelClass}>
        Referencia bíblica
        <input
          name="reference"
          defaultValue={text("reference")}
          maxLength={120}
          required
          className={adminInputClass}
        />
        <FieldError messages={state.fieldErrors.reference} />
      </label>

      <label className={adminLabelClass}>
        Estado
        <select name="status" defaultValue={text("status")} className={adminInputClass}>
          <option value="draft">Borrador</option>
          <option value="reviewed">Revisada</option>
        </select>
        <span className="text-mute text-sm font-normal">
          Solo las revisadas se pueden usar en un crucigrama.
        </span>
        <FieldError messages={state.fieldErrors.status} />
      </label>

      {state.error ? (
        <p role="alert" className="text-miss font-bold">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Guardando…" : submitLabel}
        </button>
        <Link href={cancelHref} className="text-sm font-bold underline">
          Volver al banco
        </Link>
      </div>
    </form>
  );
}
