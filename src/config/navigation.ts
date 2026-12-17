import { GAME_MODES } from "./games";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  /** Aparece en la barra inferior móvil. Los juegos se alcanzan desde Inicio. */
  inBottomBar: boolean;
};

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Inicio", href: "/", inBottomBar: true },
  ...GAME_MODES.map((mode) => ({
    id: mode.id,
    label: mode.name,
    href: mode.href,
    inBottomBar: false,
  })),
  { id: "calendar", label: "Calendario", href: "/calendario", inBottomBar: true },
  { id: "stats", label: "Estadísticas", href: "/estadisticas", inBottomBar: true },
];

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
