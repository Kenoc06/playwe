"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { adminInputClass, adminLabelClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { MAX_QUALITIES, type CharacterStatus } from "@/modules/admin/characters";
import { initialFormState, type FormState } from "@/modules/admin/form-state";

export type CharacterFormValues = {
  name: string;
  nameInfo: string;
  description: string;
  references: string;
  aliases: string;
  gender: string;
  book: string;
  epoch: string;
  jobs: string[];
  peoples: string[];
  qualities: string[];
  relationType: string;
  relationDetail: string;
  status: CharacterStatus;
  isActive: boolean;
};

export const EMPTY_CHARACTER_VALUES: CharacterFormValues = {
  name: "",
  nameInfo: "",
  description: "",
  references: "",
  aliases: "",
  gender: "",
  book: "",
  epoch: "",
  jobs: [],
  peoples: [],
  qualities: [],
  relationType: "",
  relationDetail: "",
  status: "draft",
  isActive: true,
};

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  initial: CharacterFormValues;
  /** Listas cerradas: slug -> valores permitidos, en su orden. */
  options: Record<string, string[]>;
  submitLabel: string;
  cancelHref: string;
  /** Id del personaje al editar. */
  characterId?: string;
  /** Si viene, el personaje debe seguir publicado y activo (tiene un día asignado). */
  visibilityLockedReason?: string | null;
};

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages || messages.length === 0) return null;
  return (
    <span role="alert" className="text-miss text-sm font-bold">
      {messages.join(" ")}
    </span>
  );
}

const split = (value: string | undefined) => (value ? value.split("\n").filter(Boolean) : []);

function SingleSelect({
  name,
  label,
  values,
  value,
  errors,
  optional,
}: {
  name: string;
  label: string;
  values: string[];
  value: string;
  errors?: string[];
  optional?: boolean;
}) {
  return (
    <label className={adminLabelClass}>
      {label}
      <select name={name} defaultValue={value} className={adminInputClass}>
        <option value="">{optional ? "Sin relación" : "Elige…"}</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      <FieldError messages={errors} />
    </label>
  );
}

function CheckGroup({
  name,
  label,
  help,
  values,
  selected,
  onChange,
  max,
  errors,
}: {
  name: string;
  label: string;
  help?: string;
  values: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  max?: number;
  errors?: string[];
}) {
  const full = max !== undefined && selected.length >= max;
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-bold">
        {label}{" "}
        <span className="text-mute font-normal">
          ({selected.length} elegidos{help ? `. ${help}` : ""})
        </span>
      </legend>
      <div className="border-line bg-surface grid max-h-64 gap-1 overflow-y-auto rounded-2xl border-2 p-3 sm:grid-cols-2">
        {values.map((v) => {
          const checked = selected.includes(v);
          return (
            <label key={v} className="flex items-center gap-2 py-1 text-sm">
              <input
                type="checkbox"
                name={name}
                value={v}
                checked={checked}
                disabled={!checked && full}
                onChange={(event) =>
                  onChange(
                    event.target.checked ? [...selected, v] : selected.filter((s) => s !== v),
                  )
                }
                className="size-5"
              />
              {v}
            </label>
          );
        })}
      </div>
      <FieldError messages={errors} />
    </fieldset>
  );
}

export function CharacterForm({
  action,
  initial,
  options,
  submitLabel,
  cancelHref,
  characterId,
  visibilityLockedReason,
}: Props) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const v = state.values;
  const text = (key: string, fallback: string) => (v ? (v[key] ?? "") : fallback);
  const err = state.fieldErrors;

  const [jobs, setJobs] = useState(v ? split(v.jobs) : initial.jobs);
  const [peoples, setPeoples] = useState(v ? split(v.peoples) : initial.peoples);
  const [qualities, setQualities] = useState(v ? split(v.qualities) : initial.qualities);

  const status = (v ? v.status : initial.status) as CharacterStatus;
  const isActive = v ? v.is_active === "on" : initial.isActive;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {characterId ? <input type="hidden" name="id" value={characterId} /> : null}

      <label className={adminLabelClass}>
        Nombre principal
        <input
          name="name"
          defaultValue={text("name", initial.name)}
          maxLength={100}
          autoComplete="off"
          required
          className={adminInputClass}
        />
        <span className="text-mute text-sm font-normal">
          Si hay homónimos, distínguelos entre paréntesis: José (hijo de Jacob).
        </span>
        <FieldError messages={err.name} />
      </label>

      <label className={adminLabelClass}>
        Nombres de búsqueda <span className="text-mute font-normal">(uno por línea)</span>
        <textarea
          name="aliases"
          defaultValue={text("aliases", initial.aliases)}
          rows={3}
          className={adminInputClass}
        />
        <span className="text-mute text-sm font-normal">
          Solo nombres por los que alguien buscaría. Con ellos el autocompletado también lo
          encuentra.
        </span>
        <FieldError messages={err.aliases} />
      </label>

      <label className={adminLabelClass}>
        Nombres alternativos o significado{" "}
        <span className="text-mute font-normal">(opcional, se muestra en la ficha)</span>
        <input
          name="name_info"
          defaultValue={text("name_info", initial.nameInfo)}
          maxLength={500}
          className={adminInputClass}
        />
        <FieldError messages={err.name_info} />
      </label>

      <label className={adminLabelClass}>
        Descripción bíblica
        <textarea
          name="description"
          defaultValue={text("description", initial.description)}
          rows={5}
          maxLength={4000}
          required
          className={adminInputClass}
        />
        <FieldError messages={err.description} />
      </label>

      <label className={adminLabelClass}>
        Referencias bíblicas <span className="text-mute font-normal">(una por línea)</span>
        <textarea
          name="references"
          defaultValue={text("references", initial.references)}
          rows={3}
          className={adminInputClass}
        />
        <FieldError messages={err.references} />
      </label>

      <div className="grid gap-5 sm:grid-cols-3">
        <SingleSelect
          name="gender"
          label="Género"
          values={options.genero ?? []}
          value={text("gender", initial.gender)}
          errors={err.gender}
        />
        <SingleSelect
          name="book"
          label="Libro de primera aparición"
          values={options.libro ?? []}
          value={text("book", initial.book)}
          errors={err.book}
        />
        <SingleSelect
          name="epoch"
          label="Época"
          values={options.epoca ?? []}
          value={text("epoch", initial.epoch)}
          errors={err.epoch}
        />
      </div>

      <CheckGroup
        name="jobs"
        label="Ocupación"
        values={options.ocupacion ?? []}
        selected={jobs}
        onChange={setJobs}
        errors={err.jobs}
      />
      <CheckGroup
        name="peoples"
        label="Pueblo o nacionalidad"
        values={options.pueblo ?? []}
        selected={peoples}
        onChange={setPeoples}
        errors={err.peoples}
      />
      <CheckGroup
        name="qualities"
        label="Cualidad"
        help={`1 o ${MAX_QUALITIES}`}
        values={options.cualidad ?? []}
        selected={qualities}
        onChange={setQualities}
        max={MAX_QUALITIES}
        errors={err.qualities}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <SingleSelect
          name="relation_type"
          label="Relación (opcional, no entra en la comparación)"
          values={options.relacion ?? []}
          value={text("relation_type", initial.relationType)}
          errors={err.relation_type}
          optional
        />
        <label className={adminLabelClass}>
          Persona de la relación
          <input
            name="relation_detail"
            defaultValue={text("relation_detail", initial.relationDetail)}
            maxLength={60}
            autoComplete="off"
            className={adminInputClass}
          />
          <FieldError messages={err.relation_detail} />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={adminLabelClass}>
          Estado
          <select name="status" defaultValue={status} className={adminInputClass}>
            <option value="draft">Borrador</option>
            <option value="reviewed">Revisado</option>
            <option value="published">Publicado (entra al juego)</option>
          </select>
          <span className="text-mute text-sm font-normal">
            Solo un personaje publicado aparece en el autocompletado, en el modo aleatorio y puede
            ser el del día.
          </span>
          <FieldError messages={err.status} />
        </label>

        <div className={adminLabelClass}>
          Visibilidad
          <label className="border-line bg-surface flex items-center gap-3 rounded-2xl border-2 px-4 py-3 font-normal">
            <input type="checkbox" name="is_active" defaultChecked={isActive} className="size-5" />
            Activo
          </label>
        </div>
      </div>

      {visibilityLockedReason ? (
        <p className="text-mute text-sm">{visibilityLockedReason}</p>
      ) : null}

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
          Volver a la lista
        </Link>
      </div>
    </form>
  );
}
