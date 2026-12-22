import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Solo servidor: "server-only" rompe el build si algo de esto llega al navegador. */
export function getServerEnv(): ServerEnv {
  const result = serverEnvSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
  if (!result.success) {
    throw new Error(
      `Variables de entorno del servidor inválidas:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

const adminEnvSchema = z.object({
  ADMIN_EMAIL: z.email(),
});

/** Correo del único administrador. Solo servidor. */
export function getAdminEmail(): string {
  const result = adminEnvSchema.safeParse({ ADMIN_EMAIL: process.env.ADMIN_EMAIL });
  if (!result.success) {
    throw new Error(
      `Falta ADMIN_EMAIL o no es un correo válido:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data.ADMIN_EMAIL.toLowerCase();
}
