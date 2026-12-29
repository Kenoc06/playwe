"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { startRandomWord } from "@/app/(site)/palabra/aleatoria/actions";
import { Dialog } from "@/components/modals/Dialog";
import { primaryButtonClass } from "@/components/shared/styles";
import { useActiveTime } from "@/hooks/use-active-time";
import { useReveal } from "@/hooks/use-reveal";
import { readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import { loadRandomWordState, RANDOM_WORD_KEY } from "@/modules/word-game/random-game";
import { EMPTY_SAVED_GAME } from "@/modules/word-game/saved-game";
import { WordModeTabs } from "./WordModeTabs";
import { useWordElapsed, WordPlayArea } from "./WordPlayArea";
import { WordResult } from "./WordResult";

export function RandomWordGame() {
  const raw = useSyncExternalStore(
    subscribeToStore,
    () => readRaw(RANDOM_WORD_KEY),
    () => null,
  );
  const state = useMemo(() => loadRandomWordState(raw), [raw]);
  const game = state?.game ?? null;

  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(true);
  const [pending, startTransition] = useTransition();
  const reveal = useReveal(Array.from(state?.challenge.word ?? "").length * 180 + 500);
  const elapsedMs = useWordElapsed(game);
  const finished = game !== null && game.status !== "playing";

  useActiveTime(
    RANDOM_WORD_KEY,
    game !== null && game.status === "playing" && game.startedAt !== null,
    (move) => {
      const latest = loadRandomWordState(readRaw(RANDOM_WORD_KEY));
      if (!latest || latest.game.status !== "playing" || latest.game.startedAt === null) return;
      const startedAt = move(latest.game.startedAt);
      if (startedAt !== latest.game.startedAt) {
        writeRaw(
          RANDOM_WORD_KEY,
          JSON.stringify({ ...latest, game: { ...latest.game, startedAt } }),
        );
      }
    },
  );

  function startGame() {
    setError(null);
    startTransition(async () => {
      const previous = loadRandomWordState(readRaw(RANDOM_WORD_KEY))?.challenge.word ?? null;
      const challenge = await startRandomWord(previous);
      if (!challenge) {
        setError("No se pudo iniciar la partida. Inténtalo de nuevo.");
        return;
      }
      reveal.reset();
      writeRaw(RANDOM_WORD_KEY, JSON.stringify({ v: 1, challenge, game: EMPTY_SAVED_GAME }));
      setDialogOpen(true);
    });
  }

  const startButton = (label: string) => (
    <button
      type="button"
      disabled={pending}
      onMouseDown={(event) => event.preventDefault()}
      onClick={startGame}
      className={`${primaryButtonClass} w-fit justify-center disabled:opacity-50`}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 pt-3 md:pt-6">
      <WordModeTabs current="random" />

      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Palabra aleatoria
        </h1>
        <p className="text-mute text-sm font-medium">
          Juega todas las veces que quieras. No cuenta para la racha ni para la clasificación.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-sm font-bold">
          {error}
        </p>
      ) : null}

      {state === null || game === null ? (
        startButton(pending ? "Eligiendo palabra…" : "Empezar partida")
      ) : (
        <>
          {startButton("Jugar otra")}
          <WordPlayArea
            key={state.challenge.word}
            answer={state.challenge.word}
            hint={state.challenge.hint}
            game={game}
            elapsedMs={elapsedMs}
            reveal={reveal}
            onSubmit={(next) => writeRaw(RANDOM_WORD_KEY, JSON.stringify({ ...state, game: next }))}
            onShowResult={() => setDialogOpen(true)}
          />
          <Dialog
            open={dialogOpen && finished && !reveal.active}
            onClose={() => setDialogOpen(false)}
            title={game.status === "won" ? "¡Felicidades!" : "No lo lograste esta vez"}
          >
            <div className="flex flex-col gap-5">
              <WordResult
                answer={state.challenge.word}
                meaning={state.challenge.meaning}
                guesses={game.guesses}
                elapsedMs={elapsedMs}
              />
              {startButton("Jugar otra")}
            </div>
          </Dialog>
        </>
      )}
    </div>
  );
}
