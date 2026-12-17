/**
 * Configuración central de la aplicación.
 * Para cambiar el nombre comercial, logotipo o descripción, edita SOLO este archivo.
 * La paleta de colores vive en src/app/globals.css (bloques :root).
 */
export const appConfig = {
  name: "Playwe",
  description: "Minijuegos bíblicos diarios.",
  locale: "es",
  timeZone: "America/Panama",
  logo: "/logos/logo.svg",
  icon: "/icons/icon.svg",
} as const;

export type AppConfig = typeof appConfig;
