import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.email("Escribe un correo válido."),
  password: z.string().min(1, "Escribe la contraseña."),
});
