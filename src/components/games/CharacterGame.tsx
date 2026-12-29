"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { guessDailyCharacter, publishCharacterScore } from "@/app/(site)/personajes/actions";
import { Dialog } from "@/components/modals/Dialog";
import { primaryButtonClass } from "@/components/shared/styles";
import { useNow } from "@/hooks/use-now";
import { formatChallengeDateLabel } from "@/lib/date/format";
import { readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import {
  EMPTY_CHARACTER_GAME,
  characterGameKey,
  characterPublishedKey,
  getElapsedMs,
  loadCharacterGame,
  recordGuess,
} from "@/modules/character-game/saved-game";
import type { CharacterName } from "@/schemas/character";
import type { LeaderboardRow } from "@/schemas/leaderboard";
import { CharacterModeTabs } from "./CharacterModeTabs";
import { CharacterPlayArea } from "./CharacterPlayArea";
import { CharacterResult } from "./CharacterResult";
import { LeaderboardList } from "./LeaderboardList";
import { PublishScore } from "./PublishScore";
import { Chip } from "@/components/shared/Chip";
import { useActiveTime } from "@/hooks/use-active-time";
import { flushSync } from "react-dom";
import { useReveal } from "@/hooks/use-reveal";

type CharacterGameProps = {
  date: string;
  names: CharacterName[];
  leaderboard: readonly LeaderboardRow[] | null;
  /** Fecha anterior: sin clasificación ni publicación de puntuación. */
  isPast?: boolean;
};

export function CharacterGame({ date, names, leaderboard, isPast = false }: CharacterGameProps) {
  const storageKey = characterGameKey(date);

  const raw = useSyncExternalStore(
    subscribeToStore,
    () => readRaw(storageKey),
    () => null,
  );
  const game = useMemo(() => loadCharacterGame(raw) ?? EMPTY_CHARACTER_GAME, [raw]);

  const now = useNow();
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(true);
  const [boardOpen, setBoardOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const playing = game.status === "playing";
  const reveal = useReveal(1500);
  const elapsedMs = getElapsedMs(game, now?.getTime() ?? null);

  useActiveTime(storageKey, playing && game.startedAt !== null, (move) => {
    const latest = loadCharacterGame(readRaw(storageKey));
    if (!latest || latest.status !== "playing" || latest.startedAt === null) return;
    const startedAt = move(latest.startedAt);
    if (startedAt !== latest.startedAt) {
      writeRaw(storageKey, JSON.stringify({ ...latest, startedAt }));
    }
  });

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
      flushSync(() => reveal.start(next.guesses.length));
      writeRaw(storageKey, JSON.stringify(next));
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 pt-3 md:pt-6">
      <CharacterModeTabs current="daily" />

      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Adivina el Personaje
        </h1>
        <p className="text-mute text-sm font-medium">{formatChallengeDateLabel(date)}</p>
        {isPast ? (
          <div className="mt-2">
            <Chip>Fecha anterior · no afecta tu racha</Chip>
          </div>
        ) : null}
      </div>

      <CharacterPlayArea
        names={names}
        game={game}
        elapsedMs={elapsedMs}
        pending={pending}
        error={error}
        onSelect={onSelect}
        onShowResult={() => setDialogOpen(true)}
        toolbar={
          isPast ? null : (
            <button
              type="button"
              onClick={() => setBoardOpen(true)}
              className={`${primaryButtonClass} w-fit justify-center`}
            >
              Clasificación
            </button>
          )
        }
        fresh={reveal.index}
      />

      <Dialog
        open={dialogOpen && !playing && !reveal.active}
        onClose={() => setDialogOpen(false)}
        title="¡Felicidades!"
      >
        <div className="flex flex-col gap-5">
          <CharacterResult
            attempts={game.guesses.length}
            elapsedMs={elapsedMs}
            sheet={game.sheet}
          />
          {!isPast ? (
            <PublishScore
              date={date}
              attempts={game.guesses.length}
              completionMs={elapsedMs}
              storageKey={characterPublishedKey(date)}
              onPublish={publishCharacterScore}
            />
          ) : null}
        </div>
      </Dialog>

      {isPast ? null : (
        <Dialog open={boardOpen} onClose={() => setBoardOpen(false)} title="Clasificación de hoy">
          <LeaderboardList rows={leaderboard} />
        </Dialog>
      )}
    </div>
  );
}
