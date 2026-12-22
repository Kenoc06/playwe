import "server-only";
import { redirect } from "next/navigation";
import { getAdminEmail } from "@/config/env.server";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_LOGIN } from "./routes";
import { connection } from "next/server";

export type AdminSession = { email: string };

/**
 * Devuelve la sesión solo si el usuario existe en Supabase Auth Y es el correo del administrador.
 * `getUser()` valida el token con Supabase (no confía solo en la cookie).
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (error || !email || email !== getAdminEmail()) return null;
  return { email };
}

/** Se llama al inicio de cada página y acción del panel. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect(ADMIN_LOGIN);
  return session;
}
