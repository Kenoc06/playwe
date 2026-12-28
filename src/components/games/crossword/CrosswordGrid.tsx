import { cellKey } from "@/modules/crossword-game/board-model";
import type { BoardModel } from "@/modules/crossword-game/board-model";
import type { Cursor } from "@/modules/crossword-game/game";

interface CrosswordGridProps {
  model: BoardModel;
  letters: Record<string, string>;
  cursor: Cursor;
  /** Casillas de la palabra seleccionada */
  activeKeys: ReadonlySet<string>;
  /** Casillas de palabras ya resueltas */
  lockedKeys: ReadonlySet<string>;
  /** Casilla -> retraso (ms) de la animación de palabra correcta */
  celebrating: ReadonlyMap<string, number>;
  onSelectCell: (row: number, column: number) => void;
}

export function CrosswordGrid({
  model,
  letters,
  cursor,
  activeKeys,
  lockedKeys,
  celebrating,
  onSelectCell,
}: CrosswordGridProps) {
  const items = [];

  for (let row = 0; row < model.height; row++) {
    for (let column = 0; column < model.width; column++) {
      const key = cellKey(row, column);
      const cell = model.cells.get(key);

      if (!cell) {
        items.push(<div key={key} aria-hidden="true" className="bg-block aspect-square" />);
        continue;
      }

      const letter = letters[key] ?? "";
      const isCursor = cursor.row === row && cursor.column === column;
      const tone = lockedKeys.has(key)
        ? "bg-correct text-on-accent"
        : isCursor
          ? "bg-c1 text-on-accent"
          : activeKeys.has(key)
            ? "bg-cell-active text-cell-ink"
            : "bg-cell text-cell-ink";
      const delay = celebrating.get(key);

      items.push(
        <button
          key={key}
          type="button"
          onClick={() => onSelectCell(row, column)}
          aria-current={isCursor ? "true" : undefined}
          aria-label={`Fila ${row + 1}, columna ${column + 1}${
            cell.number ? `, pista ${cell.number}` : ""
          }${letter ? `, letra ${letter}` : ", vacía"}`}
          style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }}
          className={`focus-visible:outline-c2 relative flex aspect-square items-center justify-center text-base font-bold uppercase select-none focus-visible:outline-2 sm:text-xl ${tone} ${
            delay === undefined ? "" : "cell-celebrate"
          }`}
        >
          {cell.number !== null && (
            <span className="absolute top-0 left-0.5 text-[9px] leading-tight font-semibold opacity-70">
              {cell.number}
            </span>
          )}
          {letter}
        </button>,
      );
    }
  }

  return (
    <div
      role="group"
      aria-label="Crucigrama"
      className="border-line bg-line mx-auto grid w-full max-w-136 gap-0.5 border-2 p-0.5"
      style={{ gridTemplateColumns: `repeat(${model.width}, minmax(0, 1fr))` }}
    >
      {items}
    </div>
  );
}
