import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnv } from "@/config/env.public";

/** Cliente para el navegador. Solo usa la clave pública; el acceso lo limita RLS. */
export function createClient() {
  const env = getPublicEnv();
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
