export { renderBoardText, validateBoard } from "./board";
export { generateCrossword } from "./generator";
export { buildBoardFromPlacements, MAX_BOARD_SIZE } from "./manual";
export type { PlacementInput } from "./manual";
export type {
  CrosswordBoard,
  CrosswordEntry,
  GenerateOptions,
  GenerateResult,
  Orientation,
} from "./types";
export { normalizeWord, validateWordList, WORD_PATTERN } from "./words";
