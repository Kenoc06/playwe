"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import {
  guessRandomCharacter,
  startRandomCharacter,
} from "@/app/(site)/personajes/aleatorio/actions";
import { Dialog } from "@/components/modals/Dialog";
import { primaryButtonClass } from "@/components/shared/styles";
import { useNow } from "@/hooks/use-now";
import { readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import {
  IDLE_RANDOM_STATE,
  RANDOM_CHARACTER_KEY,
  excludedTargetId,
  loadRandomState,
  recordRandomGuess,
  startRandomGame,
} from "@/modules/character-game/random-game";
import { getElapsedMs } from "@/modules/character-game/saved-game";
import type { CharacterName } from "@/schemas/character";
import { CharacterModeTabs } from "./CharacterModeTabs";
import { CharacterPlayArea } from "./CharacterPlayArea";
import { CharacterResult } from "./CharacterResult";
import { useActiveTime } from "@/hooks/use-active-time";
import { flushSync } from "react-dom";
import { useReveal } from "@/hooks/use-reveal";

export function RandomCharacterGame({ names }: { names: CharacterName[] }) {
  const raw = useSyncExternalStore(
    subscribeToStore,
    () => readRaw(RANDOM_CHARACTER_KEY),
    () => null,
  );
  const state = useMemo(() => loadRandomState(raw) ?? IDLE_RANDOM_STATE, [raw]);
  const game = state.game;

  const now = useNow();
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(true);
  const [pending, startTransition] = useTransition();

  const idle = state.targetId === null;
  const playing = game.status === "playing";
  const reveal = useReveal(1500);
  const elapsedMs = getElapsedMs(game, now?.getTime() ?? null);

  useActiveTime(RANDOM_CHARACTER_KEY, playing && game.startedAt !== null, (move) => {
    const latest = loadRandomState(readRaw(RANDOM_CHARACTER_KEY));
    if (!latest || latest.game.status !== "playing" || latest.game.startedAt === null) return;
    const startedAt = move(latest.game.startedAt);
    if (startedAt !== latest.game.startedAt) {
      writeRaw(
        RANDOM_CHARACTER_KEY,
        JSON.stringify({ ...latest, game: { ...latest.game, startedAt } }),
      );
    }
  });

  function startGame() {
    setError(null);
    startTransition(async () => {
      const latest = loadRandomState(readRaw(RANDOM_CHARACTER_KEY)) ?? IDLE_RANDOM_STATE;
      const response = await startRandomCharacter({ excludeId: excludedTargetId(latest) });
      if (!response.ok) {
        setError(response.message);
        return;
      }
      reveal.reset();
      writeRaw(RANDOM_CHARACTER_KEY, JSON.stringify(startRandomGame(latest, response.targetId)));
      setDialogOpen(true);
    });
  }

  function onSelect(characterId: string) {
    const targetId = state.targetId;
    if (!targetId) return;
    setError(null);
    const clickedAt = Date.now();
    startTransition(async () => {
      const response = await guessRandomCharacter({ targetId, characterId });
      if (!response.ok) {
        setError(response.message);
        return;
      }
      const latest = loadRandomState(readRaw(RANDOM_CHARACTER_KEY)) ?? IDLE_RANDOM_STATE;
      // Si la partida cambió mientras se esperaba la respuesta, se descarta.
      if (latest.targetId !== targetId) return;
      const next = recordRandomGuess(latest, response.result, response.sheet, {
        clickedAt,
        receivedAt: Date.now(),
      });
      flushSync(() => reveal.start(next.game.guesses.length));
      writeRaw(RANDOM_CHARACTER_KEY, JSON.stringify(next));
    });
  }

  const playAgain = (
    <button
      type="button"
      disabled={pending}
      onClick={startGame}
      className={`${primaryButtonClass} w-fit justify-center disabled:opacity-50`}
    >
      Jugar otra
    </button>
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 pt-3 md:pt-6">
      <CharacterModeTabs current="random" />

      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Personaje aleatorio
        </h1>
        <p className="text-mute text-sm font-medium">
          Juega todas las veces que quieras. Estas partidas no cuentan para la racha ni para la
          clasificación.
        </p>
      </div>

      {idle ? (
        <>
          <button
            type="button"
            disabled={pending}
            onClick={startGame}
            className={`${primaryButtonClass} w-fit justify-center disabled:opacity-50`}
          >
            {pending ? "Eligiendo personaje…" : "Empezar partida"}
          </button>
          {error ? (
            <p role="alert" className="text-sm font-bold">
              {error}
            </p>
          ) : null}
        </>
      ) : (
        <CharacterPlayArea
          names={names}
          game={game}
          elapsedMs={elapsedMs}
          pending={pending}
          error={error}
          onSelect={onSelect}
          onShowResult={() => setDialogOpen(true)}
          toolbar={playAgain}
          fresh={reveal.index}
        />
      )}

      <Dialog
        open={dialogOpen && !idle && !playing && !reveal.active}
        onClose={() => setDialogOpen(false)}
        title="¡Felicidades!"
      >
        <div className="flex flex-col gap-5">
          <CharacterResult
            attempts={game.guesses.length}
            elapsedMs={elapsedMs}
            sheet={game.sheet}
          />
          {playAgain}
        </div>
      </Dialog>
    </div>
  );
}
