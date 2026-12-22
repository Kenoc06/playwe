"use server";

import { redirect } from "next/navigation";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import type { FormState } from "@/modules/admin/form-state";
import {
  fieldErrorsOf,
  parseWordForm,
  rawWordFormValues,
  wordIdSchema,
} from "@/schemas/admin-word";
import { createWord, updateWord } from "@/services/admin-word-service";

function failure(error: string | null, formData: FormData, fieldErrors: Record<string, string[]> = {}): FormState {
  return { error, fieldErrors, values: rawWordFormValues(formData) };
}

export async function createWordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAdmin();

  const parsed = parseWordForm(formData);
  if (!parsed.success) {
    return failure("Revisa los campos marcados.", formData, fieldErrorsOf(parsed.error));
  }

  const result = await createWord(session.email, parsed.data);
  if (!result.ok) return failure(result.error, formData);

  redirect(`${adminHref(`/palabras/${result.data.id}`)}?ok=creada`);
}

export async function updateWordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return failure("La palabra no es válida.", formData);

  const parsed = parseWordForm(formData);
  if (!parsed.success) {
    return failure("Revisa los campos marcados.", formData, fieldErrorsOf(parsed.error));
  }

  const result = await updateWord(session.email, id.data, parsed.data);
  if (!result.ok) return failure(result.error, formData);

  redirect(`${adminHref(`/palabras/${id.data}`)}?ok=guardada`);
}