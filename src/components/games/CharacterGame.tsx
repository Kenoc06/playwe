"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { guessDailyCharacter } from "@/app/personajes/actions";
import { Dialog } from "@/components/modals/Dialog";
import { Chip } from "@/components/shared/Chip";
import { ClockIcon } from "@/components/shared/icons";
import { primaryButtonClass } from "@/components/shared/styles";
import { useNow } from "@/hooks/use-now";
import { formatChallengeDateLabel, formatElapsed } from "@/lib/date/format";
import { isStorageAvailable, readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import {
  EMPTY_CHARACTER_GAME,
  characterGameKey,
  loadCharacterGame,
  recordGuess,
} from "@/modules/character-game/saved-game";
import type { CharacterName } from "@/schemas/character";
import { CharacterResult } from "./CharacterResult";
import { CharacterSearch } from "./CharacterSearch";
import { GuessRow } from "./GuessRow";

const noopSubscribe = () => () => {};

export function CharacterGame({ date, names }: { date: string; names: CharacterName[] }) {
  const storageKey = characterGameKey(date);

  const raw = useSyncExternalStore(
    subscribeToStore,
    () => readRaw(storageKey),
    () => null,
  );
  const game = useMemo(() => loadCharacterGame(raw) ?? EMPTY_CHARACTER_GAME, [raw]);
  const canSave = useSyncExternalStore(noopSubscribe, isStorageAvailable, () => true);

  const now = useNow();
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(true);
  const [pending, startTransition] = useTransition();

  const playing = game.status === "playing";

  function onSelect(characterId: string) {
    setError(null);
    const clickedAt = Date.now();
    startTransition(async () => {
      const response = await guessDailyCharacter({ date, characterId });
      if (!response.ok) {
        setError(response.message);
        return;
      }
      // Se lee de nuevo el guardado por si cambió mientras se esperaba la respuesta.
      const latest = loadCharacterGame(readRaw(storageKey)) ?? EMPTY_CHARACTER_GAME;
      const next = recordGuess(latest, response.result, response.sheet, {
        clickedAt,
        receivedAt: Date.now(),
      });
      writeRaw(storageKey, JSON.stringify(next));
    });
  }

  const elapsedMs =
    game.startedAt === null
      ? 0
      : (game.finishedAt ?? now?.getTime() ?? game.startedAt) - game.startedAt;

  const attempts = game.guesses.length;
  const rows = game.guesses.map((result, index) => ({ result, number: index + 1 })).reverse();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 pt-3 md:pt-6">
      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Character Dle
        </h1>
        <p className="text-mute text-sm font-medium">{formatChallengeDateLabel(date)}</p>
      </div>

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

      {playing ? (
        <CharacterSearch names={names} onSelect={onSelect} disabled={pending} />
      ) : (
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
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
          <GuessRow key={number} result={result} number={number} />
        ))}
      </ol>

      <Dialog
        open={dialogOpen && !playing}
        onClose={() => setDialogOpen(false)}
        title="¡Felicidades!"
      >
        <CharacterResult attempts={attempts} elapsedMs={elapsedMs} sheet={game.sheet} />
      </Dialog>
    </div>
  );
}
