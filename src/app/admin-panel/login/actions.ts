"use server";

import { redirect } from "next/navigation";
import { getAdminEmail } from "@/config/env.server";
import { ADMIN_BASE, ADMIN_LOGIN } from "@/lib/admin/routes";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/modules/admin/form-state";
import { adminLoginSchema } from "@/schemas/admin";

const GENERIC_ERROR = "Correo o contraseña incorrectos.";

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = adminLoginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return {
      error: null,
      fieldErrors: z_fieldErrors(parsed.error),
      values: { email: String(formData.get("email") ?? "") },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  // Mismo mensaje para cualquier fallo: no se revela si el correo existe.
  if (error || !data.user?.email) {
    return { error: GENERIC_ERROR, fieldErrors: {}, values: { email: parsed.data.email } };
  }

  // Aunque otro usuario existiera en Auth, solo entra el correo del administrador.
  if (data.user.email.toLowerCase() !== getAdminEmail()) {
    await supabase.auth.signOut();
    return { error: GENERIC_ERROR, fieldErrors: {}, values: { email: parsed.data.email } };
  }

  redirect(ADMIN_BASE);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(ADMIN_LOGIN);
}

function z_fieldErrors(error: import("zod").ZodError): Record<string, string[]> {
  const flat = error.flatten().fieldErrors as Record<string, string[] | undefined>;
  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (messages && messages.length > 0) result[key] = messages;
  }
  return result;
}
