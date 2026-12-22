import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/config/env.public";
import { getServerEnv } from "@/config/env.server";

/**
 * Cliente con privilegios totales (salta RLS). SOLO para código de servidor
 * del panel administrativo. Nunca importar desde componentes de cliente.
 *
 * `actor` es el correo del administrador: viaja en una cabecera y el historial
 * de cambios lo usa para saber quién hizo cada modificación.
 */
export function createAdminClient(actor?: string) {
  const publicEnv = getPublicEnv();
  const serverEnv = getServerEnv();
  return createClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, serverEnv.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: actor ? { headers: { "x-admin-email": actor } } : undefined,
  });
}
