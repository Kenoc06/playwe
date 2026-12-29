import type { CSSProperties } from "react";
import { MAX_ATTEMPTS, type Guess, type LetterStatus } from "@/modules/word-game";
import { cn } from "@/utils/cn";

const STATUS_CLASS: Record<LetterStatus, string> = {
  correct: "bg-correct text-on-accent",
  present: "bg-present text-on-accent",
  absent: "bg-absent text-ink",
};

const STATUS_LABEL: Record<LetterStatus, string> = {
  correct: "en su posición",
  present: "en otra posición",
  absent: "no está en la palabra",
};

type WordBoardProps = {
  length: number;
  guesses: readonly Guess[];
  current: string;
  playing: boolean;
  revealRow?: number | null;
};

export function WordBoard({ length, guesses, current, playing, revealRow }: WordBoardProps) {
  const typed = Array.from(current);
  const textSize = length <= 6 ? "text-2xl" : length <= 9 ? "text-xl" : "text-base";

  // El tamaño de casilla se adapta a la altura de la pantalla para que el teclado quepa.
  const style = {
    gridTemplateColumns: `repeat(${length}, minmax(0, var(--tile)))`,
    "--tile": "clamp(32px, calc((100dvh - 410px) / 7 - 8px), 54px)",
  } as CSSProperties;

  const rows = Array.from({ length: MAX_ATTEMPTS }, (_, row) => row);

  return (
    <div
      role="group"
      aria-label="Tablero de intentos"
      className="grid justify-center gap-1.5"
      style={style}
    >
      {rows.flatMap((row) =>
        Array.from({ length }, (_, col) => {
          const guess = guesses[row];
          const letter = guess
            ? Array.from(guess.word)[col]
            : row === guesses.length && playing
              ? typed[col]
              : undefined;
          const status = guess?.statuses[col];

          return (
            <div
              key={`${row}-${col}`}
              className={cn(
                "border-line font-display shadow-hard grid aspect-square place-items-center rounded-xl border-2 font-extrabold",
                textSize,
                status ? STATUS_CLASS[status] : letter ? "border-ink bg-surface-2" : "bg-surface",
                status && row === revealRow && `tile-flip face-${status}`,
              )}
              style={row === revealRow ? { animationDelay: `${col * 180}ms` } : undefined}
            >
              {letter ? (
                <>
                  <span aria-hidden="true">{letter}</span>
                  {status ? (
                    <span className="sr-only">{`${letter}, ${STATUS_LABEL[status]}`}</span>
                  ) : null}
                </>
              ) : null}
            </div>
          );
        }),
      )}
    </div>
  );
}
