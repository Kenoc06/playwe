/** Ruta fija del panel. No hay ningún enlace público hacia ella. */
export const ADMIN_BASE = "/admin-panel";
export const ADMIN_LOGIN = `${ADMIN_BASE}/login`;

export function adminHref(subPath = ""): string {
  return `${ADMIN_BASE}${subPath}`;
}
