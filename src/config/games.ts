/**
 * Registro de modos de juego.
 * Para añadir un modo nuevo: crear su módulo en src/modules/, su ruta en src/app/
 * y registrarlo aquí. La navegación, el calendario y las estadísticas leerán este registro.
 */
export const GAME_MODES = [
  {
    id: "word",
    name: "Adivina la palabra",
    href: "/palabra",
    description: "Una palabra bíblica al día. Siete intentos.",
    accent: "c1",
  },
  {
    id: "character",
    name: "Adivina el personaje",
    href: "/personajes",
    description: "Adivina el personaje comparando sus características.",
    accent: "c2",
  },
  {
    id: "crossword",
    name: "Crucigrama",
    href: "/crucigrama",
    description: "El crucigrama del día, con pistas y referencias.",
    accent: "c3",
  },
] as const;

export type GameModeId = (typeof GAME_MODES)[number]["id"];
export type GameMode = (typeof GAME_MODES)[number];

export function getGameMode(id: GameModeId): GameMode {
  const mode = GAME_MODES.find((m) => m.id === id);
  if (!mode) throw new Error(`Modo de juego desconocido: ${id}`);
  return mode;
}

/** Devuelve el modo al que pertenece una ruta (por ejemplo "/palabra/2026-12-17"). */
export function getGameModeByPath(pathname: string): GameMode | undefined {
  return GAME_MODES.find((m) => pathname === m.href || pathname.startsWith(`${m.href}/`));
}
