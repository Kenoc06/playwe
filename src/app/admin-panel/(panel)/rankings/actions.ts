"use server";

import { redirect } from "next/navigation";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import type { FormState } from "@/modules/admin/form-state";
import { deleteRankingEntry } from "@/services/admin-ranking-service";

function simpleError(error: string): FormState {
  return { error, fieldErrors: {} };
}

export async function deleteRankingEntryAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!/^[\w-]{1,64}$/.test(id)) return simpleError("El resultado no es válido.");

  const result = await deleteRankingEntry(session.email, id);
  if (!result.ok) return simpleError(result.error);

  redirect(
    `${adminHref("/rankings")}?modo=${result.data.mode}&fecha=${result.data.date}&ok=eliminado`,
  );
}
