"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { adminCardClass, adminInputClass, adminLabelClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { initialFormState, type FormState } from "@/modules/admin/form-state";
import { DIFFICULTY_LABELS, difficultyForLength } from "@/modules/admin/words";

export type WordFormValues = {
  word: string;
  hint: string;
  meaning: string;
  category: string;
  status: string;
  is_active: string;
};

export const EMPTY_WORD_VALUES: WordFormValues = {
  word: "",
  hint: "",
  meaning: "",
  category: "",
  status: "draft",
  is_active: "on",
};

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: WordFormValues;
  submitLabel: string;
  cancelHref: string;
  /** Id de la palabra al editar. */
  wordId?: string;
  /** Si no es null, el texto de la palabra no se puede cambiar (el motivo). */
  textLockedReason?: string | null;
};

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages || messages.length === 0) return null;
  return (
    <span role="alert" className="text-miss text-sm font-bold">
      {messages[0]}
    </span>
  );
}

export function WordForm({
  action,
  initial,
  submitLabel,
  cancelHref,
  wordId,
  textLockedReason,
}: Props) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const values = state.values ?? initial;
  const [word, setWord] = useState(values.word);
  const errors = state.fieldErrors;
  const cleanLength = word.trim().length;
  const locked = Boolean(textLockedReason);

  return (
    <form action={formAction} className={`${adminCardClass} flex flex-col gap-5`}>
      {wordId ? <input type="hidden" name="id" value={wordId} /> : null}

      {state.error ? (
        <p role="alert" className="text-miss font-bold">
          {state.error}
        </p>
      ) : null}

      <label className={adminLabelClass}>
        Palabra
        <input
          name="word"
          defaultValue={values.word}
          onChange={(event) => setWord(event.target.value)}
          readOnly={locked}
          maxLength={12}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          required
          className={`${adminInputClass} font-display text-xl font-extrabold tracking-widest uppercase`}
        />
        <span className="text-mute text-xs font-normal">
          {cleanLength > 0
            ? `${cleanLength} letras · dificultad ${DIFFICULTY_LABELS[difficultyForLength(cleanLength)]}`
            : "De 3 a 12 letras, A-Z y Ñ, sin tildes ni espacios."}
        </span>
        {locked ? <span className="text-mute text-xs font-normal">{textLockedReason}</span> : null}
        <FieldError messages={errors.word} />
      </label>

      <label className={adminLabelClass}>
        Pista
        <input
          name="hint"
          defaultValue={values.hint}
          maxLength={300}
          required
          className={adminInputClass}
        />
        <FieldError messages={errors.hint} />
      </label>

      <label className={adminLabelClass}>
        Significado (opcional)
        <textarea
          name="meaning"
          defaultValue={values.meaning}
          rows={4}
          maxLength={2000}
          className={adminInputClass}
        />
        <FieldError messages={errors.meaning} />
      </label>

      <label className={adminLabelClass}>
        Categoría (opcional)
        <input
          name="category"
          defaultValue={values.category}
          maxLength={40}
          className={adminInputClass}
        />
        <FieldError messages={errors.category} />
      </label>

      <label className={adminLabelClass}>
        Estado
        <select name="status" defaultValue={values.status} className={adminInputClass}>
          <option value="draft">Borrador</option>
          <option value="reviewed">Revisada (lista para programar)</option>
        </select>
        <FieldError messages={errors.status} />
      </label>

      <label className="flex items-center gap-3 text-sm font-bold">
        <input
          type="checkbox"
          name="is_active"
          defaultChecked={values.is_active === "on"}
          className="size-5"
        />
        Activa (si se desactiva, no se puede programar)
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Guardando…" : submitLabel}
        </button>
        <Link href={cancelHref} className="text-sm font-bold underline">
          Volver a la lista
        </Link>
      </div>
    </form>
  );
}
