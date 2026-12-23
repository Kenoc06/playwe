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
  logo: "/logos/logo.png",
  // Los iconos del navegador son src/app/{favicon.ico,icon.png,apple-icon.png}.
  icon: "/icon.png",
} as const;

export type AppConfig = typeof appConfig;
