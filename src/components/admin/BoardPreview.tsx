import type { CrosswordBoard } from "@/modules/crossword-game";

/** Dibujo del tablero para el administrador: letras visibles, números de pista y casillas bloqueadas. */
export function BoardPreview({
  board,
}: {
  board: Pick<CrosswordBoard, "width" | "height" | "rows"> & {
    entries: Array<{ row: number; column: number; number: number }>;
  };
}) {
  const numbers = new Map<string, number>();
  for (const entry of board.entries) numbers.set(`${entry.row},${entry.column}`, entry.number);

  return (
    <div className="overflow-x-auto">
      <div
        role="img"
        aria-label={`Tablero de ${board.width} por ${board.height}`}
        className="inline-grid gap-0.5"
        style={{ gridTemplateColumns: `repeat(${board.width}, 2.25rem)` }}
      >
        {board.rows.flatMap((row, r) =>
          [...row].map((letter, c) =>
            letter === "#" ? (
              <div key={`${r},${c}`} className="size-9 rounded bg-transparent" aria-hidden="true" />
            ) : (
              <div
                key={`${r},${c}`}
                className="border-line bg-surface relative flex size-9 items-center justify-center rounded border-2 text-lg font-extrabold"
              >
                {numbers.has(`${r},${c}`) ? (
                  <span className="text-mute absolute top-0 left-0.5 text-[10px] leading-none font-bold">
                    {numbers.get(`${r},${c}`)}
                  </span>
                ) : null}
                {letter}
              </div>
            ),
          ),
        )}
      </div>
    </div>
  );
}
