import { formatElapsed } from "@/lib/date/format";
import { Confetti } from "./Confetti";

export interface CrosswordAnswer {
  id: string;
  number: number;
  orientation: "across" | "down";
  answer: string;
  clue: string;
  reference: string;
}

interface CrosswordResultProps {
  dateLabel: string;
  elapsedMs: number;
  answers: readonly CrosswordAnswer[];
  confetti: boolean;
}

export function CrosswordResult({ dateLabel, elapsedMs, answers, confetti }: CrosswordResultProps) {
  return (
    <div className="flex flex-col gap-4">
      {confetti ? <Confetti /> : null}

      <p className="text-mute text-sm font-bold">Crucigrama del {dateLabel}</p>

      <dl className="grid grid-cols-2 gap-3 text-center">
        <div className="border-line bg-surface-2 rounded-2xl border-2 px-3 py-2">
          <dt className="text-mute text-xs font-bold">Palabras</dt>
          <dd className="font-display text-xl font-extrabold">{answers.length}</dd>
        </div>
        <div className="border-line bg-surface-2 rounded-2xl border-2 px-3 py-2">
          <dt className="text-mute text-xs font-bold">Tiempo</dt>
          <dd className="font-display text-xl font-extrabold tabular-nums">
            {formatElapsed(elapsedMs)}
          </dd>
        </div>
      </dl>

      <div>
        <h3 className="text-mute mb-2 text-sm font-bold">Respuestas</h3>
        <ul className="grid gap-2">
          {answers.map((item) => (
            <li key={item.id} className="leading-snug">
              <span className="text-c1 font-bold">
                {item.number} {item.orientation === "across" ? "H" : "V"}
              </span>{" "}
              <span className="font-display font-extrabold tracking-wide">{item.answer}</span>
              <span className="text-mute block text-xs">
                {item.clue} ({item.reference})
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
