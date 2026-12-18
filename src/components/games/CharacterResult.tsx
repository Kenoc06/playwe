import { formatElapsed } from "@/lib/date/format";
import type { CharacterSheet } from "@/schemas/character";
import { CharacterSheetView } from "./CharacterSheetView";

type CharacterResultProps = {
  attempts: number;
  elapsedMs: number;
  sheet: CharacterSheet | null;
};

export function CharacterResult({ attempts, elapsedMs, sheet }: CharacterResultProps) {
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-3 text-center">
        <div className="border-line bg-surface-2 rounded-2xl border-2 px-3 py-2">
          <dt className="text-mute text-xs font-bold">Intentos</dt>
          <dd className="font-display text-xl font-extrabold">{attempts}</dd>
        </div>
        <div className="border-line bg-surface-2 rounded-2xl border-2 px-3 py-2">
          <dt className="text-mute text-xs font-bold">Tiempo</dt>
          <dd className="font-display text-xl font-extrabold tabular-nums">
            {formatElapsed(elapsedMs)}
          </dd>
        </div>
      </dl>
      {sheet ? (
        <CharacterSheetView sheet={sheet} />
      ) : (
        <p className="text-mute">No se pudo cargar la ficha del personaje.</p>
      )}
    </div>
  );
}
