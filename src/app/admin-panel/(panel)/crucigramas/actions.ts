"use server";

import { redirect } from "next/navigation";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import type { FormState } from "@/modules/admin/form-state";
import {
  bankWordFieldErrors,
  generateInputSchema,
  parseBankWordForm,
  rawBankWordValues,
  rebuildInputSchema,
  saveBoardInputSchema,
} from "@/schemas/admin-crossword";
import { assignDateSchema, wordIdSchema } from "@/schemas/admin-word";
import {
  assignCrossword,
  createBankWord,
  deleteBankWord,
  deleteCrossword,
  previewCrossword,
  saveCrosswordBoard,
  setCrosswordReview,
  unassignCrossword,
  updateBankWord,
  type PreviewResult,
} from "@/services/admin-crossword-service";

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

export async function createBankWordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const parsed = parseBankWordForm(formData);
  if (!parsed.success) {
    return failure("Revisa los campos marcados.", formData, bankWordFieldErrors(parsed.error));
  }

  const result = await createBankWord(session.email, parsed.data);
  if (!result.ok) return failure(result.error, formData);

  redirect(`${adminHref(`/crucigramas/palabras/${result.data.id}`)}?ok=creada`);
}

export async function updateBankWordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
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

export async function deleteBankWordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("La palabra no es válida.");

  const result = await deleteBankWord(session.email, id.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref("/crucigramas/palabras")}?ok=eliminada`);
}

// ---------- Constructor (se llaman desde el constructor, no desde un formulario) ----------

export async function generateCrosswordAction(input: unknown): Promise<PreviewResult> {
  const session = await requireAdmin();
  const parsed = generateInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      problems: [parsed.error.issues[0]?.message ?? "Datos no válidos."],
      problematicWords: [],
    };
  }
  return previewCrossword(session.email, parsed.data);
}

export async function rebuildCrosswordAction(input: unknown): Promise<PreviewResult> {
  const session = await requireAdmin();
  const parsed = rebuildInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      problems: [parsed.error.issues[0]?.message ?? "Datos no válidos."],
      problematicWords: [],
    };
  }
  return previewCrossword(session.email, {
    wordIds: parsed.data.wordIds,
    seed: 1,
    placements: parsed.data.placements,
  });
}

/** Guarda el tablero como borrador y lleva a su página. Si algo falla, devuelve el motivo. */
export async function saveCrosswordBoardAction(input: unknown): Promise<{ error: string }> {
  const session = await requireAdmin();
  const parsed = saveBoardInputSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos no válidos." };

  const result = await saveCrosswordBoard(session.email, {
    crosswordId: parsed.data.crosswordId,
    wordIds: parsed.data.wordIds,
    placements: parsed.data.placements,
    origin: parsed.data.origin,
  });
  if (!result.ok) return { error: result.error };

  redirect(`${adminHref(`/crucigramas/${result.data.id}`)}?ok=tablero-guardado`);
}

// ---------- Estado, programación y borrado ----------

async function setReview(
  formData: FormData,
  status: "draft" | "reviewed",
  flash: string,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("El crucigrama no es válido.");

  const result = await setCrosswordReview(session.email, id.data, status);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref(`/crucigramas/${id.data}`)}?ok=${flash}`);
}

export async function markCrosswordReviewedAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  return setReview(formData, "reviewed", "crucigrama-revisado");
}

export async function markCrosswordDraftAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  return setReview(formData, "draft", "crucigrama-borrador");
}

export async function assignCrosswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("El crucigrama no es válido.");
  const date = assignDateSchema.safeParse(String(formData.get("date") ?? ""));
  if (!date.success) return simpleError("Elige una fecha válida.");

  const result = await assignCrossword(session.email, id.data, date.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref(`/crucigramas/${id.data}`)}?ok=crucigrama-programado`);
}

export async function unassignCrosswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("El crucigrama no es válido.");

  const result = await unassignCrossword(session.email, id.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref(`/crucigramas/${id.data}`)}?ok=quitada`);
}

export async function deleteCrosswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();

  const id = wordIdSchema.safeParse(String(formData.get("id") ?? ""));
  if (!id.success) return simpleError("El crucigrama no es válido.");

  const result = await deleteCrossword(session.email, id.data);
  if (!result.ok) return simpleError(result.error);

  redirect(`${adminHref("/crucigramas")}?ok=crucigrama-eliminado`);
}
