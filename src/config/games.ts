/**
 * Registro de modos de juego.
 * Para añadir un modo nuevo: crear su módulo en src/modules/, su ruta en src/app/
 * y registrarlo aquí. La navegación, el calendario y las estadísticas leerán este registro.
 */
export const GAME_MODES = [
  { id: "word", name: "Adivina la palabra", href: "/palabra" },
  { id: "character", name: "Character Dle", href: "/personajes" },
  { id: "crossword", name: "Crucigrama", href: "/crucigrama" },
] as const;

export type GameModeId = (typeof GAME_MODES)[number]["id"];
export type GameMode = (typeof GAME_MODES)[number];

export function getGameMode(id: GameModeId): GameMode {
  const mode = GAME_MODES.find((m) => m.id === id);
  if (!mode) throw new Error(`Modo de juego desconocido: ${id}`);
  return mode;
}
