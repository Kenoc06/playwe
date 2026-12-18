import { formatElapsed } from "@/lib/date/format";
import { MAX_ATTEMPTS, type Guess, type LetterStatus } from "@/modules/word-game";
import { cn } from "@/utils/cn";

const DOT_CLASS: Record<LetterStatus, string> = {
  correct: "bg-correct",
  present: "bg-present",
  absent: "bg-absent",
};

type WordResultProps = {
  answer: string;
  meaning: string | null;
  guesses: readonly Guess[];
  elapsedMs: number;
};

export function WordResult({ answer, meaning, guesses, elapsedMs }: WordResultProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-mute text-sm font-bold">La palabra era</p>
        <p className="font-display text-3xl font-extrabold tracking-wide">{answer}</p>
      </div>

      {meaning ? (
        <div>
          <p className="text-mute text-sm font-bold">Significado</p>
          <p className="leading-snug">{meaning}</p>
        </div>
      ) : null}

      <dl className="grid grid-cols-2 gap-3 text-center">
        <div className="border-line bg-surface-2 rounded-2xl border-2 px-3 py-2">
          <dt className="text-mute text-xs font-bold">Intentos</dt>
          <dd className="font-display text-xl font-extrabold">
            {guesses.length}/{MAX_ATTEMPTS}
          </dd>
        </div>
        <div className="border-line bg-surface-2 rounded-2xl border-2 px-3 py-2">
          <dt className="text-mute text-xs font-bold">Tiempo</dt>
          <dd className="font-display text-xl font-extrabold tabular-nums">
            {formatElapsed(elapsedMs)}
          </dd>
        </div>
      </dl>

      <div
        role="img"
        aria-label="Resumen de tus intentos"
        className="flex flex-col items-center gap-1"
      >
        {guesses.map((guess, row) => (
          <div key={row} className="flex gap-1">
            {guess.statuses.map((status, col) => (
              <span
                key={col}
                className={cn("border-line size-4 rounded-[4px] border", DOT_CLASS[status])}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
