"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Chip } from "@/components/shared/Chip";
import { ClockIcon } from "@/components/shared/icons";
import { primaryButtonClass } from "@/components/shared/styles";
import { formatElapsed } from "@/lib/date/format";
import { isStorageAvailable } from "@/lib/storage/local-store";
import type { SavedCharacterGame } from "@/modules/character-game/saved-game";
import type { CharacterName } from "@/schemas/character";
import { CharacterSearch } from "./CharacterSearch";
import { GuessRow } from "./GuessRow";

const noopSubscribe = () => () => {};

type CharacterPlayAreaProps = {
  names: CharacterName[];
  game: SavedCharacterGame;
  elapsedMs: number;
  pending: boolean;
  error: string | null;
  onSelect: (characterId: string) => void;
  onShowResult: () => void;
  /** Botones extra que se muestran antes del campo de búsqueda. */
  toolbar?: ReactNode;
  fresh?: number | null;
};

export function CharacterPlayArea({
  names,
  game,
  elapsedMs,
  pending,
  error,
  onSelect,
  onShowResult,
  toolbar,
  fresh,
}: CharacterPlayAreaProps) {
  const canSave = useSyncExternalStore(noopSubscribe, isStorageAvailable, () => true);
  const playing = game.status === "playing";
  const attempts = game.guesses.length;
  const rows = game.guesses.map((result, index) => ({ result, number: index + 1 })).reverse();

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Chip>
          {attempts} {attempts === 1 ? "intento" : "intentos"}
        </Chip>
        {game.startedAt !== null ? (
          <Chip>
            <ClockIcon size={16} />
            <span className="tabular-nums">{formatElapsed(elapsedMs)}</span>
          </Chip>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <Chip>= Verde: igual</Chip>
        <Chip>≈ Amarillo: coincide en parte</Chip>
        <Chip>✕ Rojo: no coincide</Chip>
      </div>

      {canSave ? null : (
        <p
          role="note"
          className="border-line bg-c3 text-on-accent rounded-xl border-2 px-3 py-2 text-sm font-medium"
        >
          Tu navegador no permite guardar el progreso: si recargas o cierras la página, se perderá
          la partida.
        </p>
      )}

      {toolbar}

      {playing ? (
        <CharacterSearch names={names} onSelect={onSelect} disabled={pending} />
      ) : (
        <button
          type="button"
          onClick={onShowResult}
          className={`${primaryButtonClass} w-fit justify-center`}
        >
          Ver resultado
        </button>
      )}

      {error ? (
        <p role="alert" className="text-sm font-bold">
          {error}
        </p>
      ) : null}

      <ol className="flex flex-col gap-3">
        {rows.map(({ result, number }) => (
          <GuessRow key={number} result={result} number={number} animate={number === fresh} />
        ))}
      </ol>
    </>
  );
}
