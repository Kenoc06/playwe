/**
 * Configuración central de la aplicación.
 * Para cambiar el nombre comercial, logotipo o colores, edita SOLO este archivo.
 * (Valores provisionales: la identidad visual se define en la Fase 2.)
 */
export const appConfig = {
  name: "Playwe",
  description: "Minijuegos bíblicos diarios.",
  locale: "es",
  timeZone: "America/Panama",
  logo: "/logos/logo.svg",
  icon: "/icons/icon.svg",
  colors: {
    primary: "#4f46e5",
  },
} as const;

export type AppConfig = typeof appConfig;
