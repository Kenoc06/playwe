"use server";

import { redirect } from "next/navigation";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import type { FormState } from "@/modules/admin/form-state";
import { bankWordFieldErrors, parseBankWordForm, rawBankWordValues } from "@/schemas/admin-crossword";
import { wordIdSchema } from "@/schemas/admin-word";
import { createBankWord, deleteBankWord, updateBankWord } from "@/services/admin-crossword-service";

function failure(
  error: string | null,
  formData: FormData,
  fieldErrors: Record<string, string[]> = {},
): FormState {
  return { error, fieldErrors, values: rawBankWordValues(formData) };
}

function simpleError(error: string): FormState {
  return { error, fieldErrors: {} };
}

export async function createBankWordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAdmin();

  const parsed = parseBankWordForm(formData);
  if (!parsed.success) {
    return failure("Revisa los campos marcados.", formData, bankWordFieldErrors(parsed.error));
  }

  const result = await createBankWord(session.email, parsed.data);
  if (!result.ok) return failure(result.error, formData);

  redirect(`${adminHref(`/crucigramas/palabras/${result.data.id}`)}?ok=creada`);
}

export async function updateBankWordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return failure("La palabra no es válida.", formData);

  const parsed = parseBankWordForm(formData);
  if (!parsed.success) {
    return failure("Revisa los campos marcados.", formData, bankWordFieldErrors(parsed.error));
  }

  const result = await updateBankWord(session.email, id.data, parsed.data);
  if (!result.ok) return failure(result.error, formData);

  redirect(`${adminHref(`/crucigramas/palabras/${id.data}`)}?ok=guardada`);
}

export async function deleteBankWordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("La palabra no es válida.");

  const result = await deleteBankWord(session.email, id.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref("/crucigramas/palabras")}?ok=eliminada`);
}