"use server";

import { redirect } from "next/navigation";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import type { FormState } from "@/modules/admin/form-state";
import { assignDateSchema, wordIdSchema } from "@/schemas/admin-word";
import {
  characterFieldErrors,
  parseCharacterForm,
  parseOptionForm,
  rawCharacterFormValues,
} from "@/schemas/admin-character";
import {
  addOption,
  assignCharacter,
  deleteCharacter,
  deleteOption,
  saveCharacter,
  unassignCharacter,
  updateOption,
} from "@/services/admin-character-service";

function failure(
  error: string | null,
  formData: FormData,
  fieldErrors: Record<string, string[]> = {},
): FormState {
  return { error, fieldErrors, values: rawCharacterFormValues(formData) };
}

export async function createCharacterAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const parsed = parseCharacterForm(formData);
  if (!parsed.success) {
    return failure("Revisa los campos marcados.", formData, characterFieldErrors(parsed.error));
  }

  const result = await saveCharacter(session.email, null, parsed.data);
  if (!result.ok) return failure(result.error, formData);

  redirect(`${adminHref(`/personajes/${result.data.id}`)}?ok=creado`);
}

export async function updateCharacterAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return failure("El personaje no es válido.", formData);

  const parsed = parseCharacterForm(formData);
  if (!parsed.success) {
    return failure("Revisa los campos marcados.", formData, characterFieldErrors(parsed.error));
  }

  const result = await saveCharacter(session.email, id.data, parsed.data);
  if (!result.ok) return failure(result.error, formData);

  redirect(`${adminHref(`/personajes/${id.data}`)}?ok=guardado`);
}

function simpleError(error: string): FormState {
  return { error, fieldErrors: {} };
}

export async function assignCharacterAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("El personaje no es válido.");
  const date = assignDateSchema.safeParse(String(formData.get("date") ?? ""));
  if (!date.success) return simpleError("Elige una fecha válida.");

  const result = await assignCharacter(session.email, id.data, date.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref(`/personajes/${id.data}`)}?ok=programado`);
}

export async function unassignCharacterAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("El personaje no es válido.");

  const result = await unassignCharacter(session.email, id.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref(`/personajes/${id.data}`)}?ok=quitada`);
}

export async function deleteCharacterAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("El personaje no es válido.");

  const result = await deleteCharacter(session.email, id.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref("/personajes")}?ok=eliminado`);
}

// ---- Listas cerradas ----
// Estas acciones reciben primero el identificador del valor y de su lista (vía bind) y luego el formulario.

export async function addOptionAction(
  slug: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const parsed = parseOptionForm(formData);
  if (!parsed.success) return simpleError(parsed.error.issues[0]?.message ?? "Revisa el valor.");

  const result = await addOption(session.email, slug, parsed.data.value, parsed.data.feminineValue);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref("/personajes/listas")}?ok=valor-agregado#${slug}`);
}

export async function updateOptionAction(
  id: string,
  slug: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const optionId = wordIdSchema.safeParse(id);
  if (!optionId.success) return simpleError("El valor no es válido.");
  const parsed = parseOptionForm(formData);
  if (!parsed.success) return simpleError(parsed.error.issues[0]?.message ?? "Revisa el valor.");

  const result = await updateOption(
    session.email,
    optionId.data,
    parsed.data.value,
    parsed.data.feminineValue,
  );
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref("/personajes/listas")}?ok=valor-guardado#${slug}`);
}

export async function deleteOptionAction(
  id: string,
  slug: string,
  _prev: FormState,
  _formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const optionId = wordIdSchema.safeParse(id);
  if (!optionId.success) return simpleError("El valor no es válido.");

  const result = await deleteOption(session.email, optionId.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref("/personajes/listas")}?ok=valor-eliminado#${slug}`);
}
