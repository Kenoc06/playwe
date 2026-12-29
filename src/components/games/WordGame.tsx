"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { publishWordScore } from "@/app/(site)/palabra/actions";
import { Dialog } from "@/components/modals/Dialog";
import { Chip } from "@/components/shared/Chip";
import { useActiveTime } from "@/hooks/use-active-time";
import { useReveal } from "@/hooks/use-reveal";
import { formatChallengeDateLabel } from "@/lib/date/format";
import { readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import {
  EMPTY_SAVED_GAME,
  loadSavedGame,
  wordGameKey,
  wordPublishedKey,
} from "@/modules/word-game/saved-game";
import type { LeaderboardRow } from "@/schemas/leaderboard";
import type { DailyWord } from "@/schemas/word";
import { LeaderboardList } from "./LeaderboardList";
import { PublishScore } from "./PublishScore";
import { WordModeTabs } from "./WordModeTabs";
import { useWordElapsed, WordPlayArea } from "./WordPlayArea";
import { WordResult } from "./WordResult";

export function WordGame({
  challenge,
  leaderboard,
  isPast = false,
}: {
  challenge: DailyWord;
  leaderboard: readonly LeaderboardRow[] | null;
  /** Fecha anterior: sin clasificación ni publicación de puntuación. */
  isPast?: boolean;
}) {
  const length = Array.from(challenge.word).length;
  const storageKey = wordGameKey(challenge.date);

  const raw = useSyncExternalStore(
    subscribeToStore,
    () => readRaw(storageKey),
    () => null,
  );
  const game = useMemo(() => loadSavedGame(raw, length) ?? EMPTY_SAVED_GAME, [raw, length]);

  const [dialogOpen, setDialogOpen] = useState(true);
  const [boardOpen, setBoardOpen] = useState(false);
  const reveal = useReveal(length * 180 + 500);
  const elapsedMs = useWordElapsed(game);
  const playing = game.status === "playing";

  useActiveTime(storageKey, playing && game.startedAt !== null, (move) => {
    const latest = loadSavedGame(readRaw(storageKey), length);
    if (!latest || latest.status !== "playing" || latest.startedAt === null) return;
    const startedAt = move(latest.startedAt);
    if (startedAt !== latest.startedAt) {
      writeRaw(storageKey, JSON.stringify({ ...latest, startedAt }));
    }
  });

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 pt-3 md:pt-6">
      {isPast ? null : <WordModeTabs current="daily" />}

      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Adivina la palabra
        </h1>
        <p className="text-mute text-sm font-medium">{formatChallengeDateLabel(challenge.date)}</p>
      </div>

      <WordPlayArea
        key={storageKey}
        answer={challenge.word}
        hint={challenge.hint}
        game={game}
        elapsedMs={elapsedMs}
        reveal={reveal}
        onSubmit={(next) => writeRaw(storageKey, JSON.stringify(next))}
        onShowResult={() => setDialogOpen(true)}
        toolbar={
          isPast ? (
            <Chip>Fecha anterior · no afecta tu racha</Chip>
          ) : (
            <button
              type="button"
              onClick={() => setBoardOpen(true)}
              className="border-line bg-c1 text-on-accent shadow-hard ml-auto rounded-xl border-2 px-3 py-1.5 text-sm font-bold active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Clasificación
            </button>
          )
        }
      />

      <Dialog
        open={dialogOpen && !playing && !reveal.active}
        onClose={() => setDialogOpen(false)}
        title={game.status === "won" ? "¡Felicidades!" : "No lo lograste esta vez"}
      >
        <div className="flex flex-col gap-5">
          <WordResult
            answer={challenge.word}
            meaning={challenge.meaning}
            guesses={game.guesses}
            elapsedMs={elapsedMs}
          />
          {game.status === "won" && !isPast ? (
            <PublishScore
              date={challenge.date}
              attempts={game.guesses.length}
              completionMs={elapsedMs}
              storageKey={wordPublishedKey(challenge.date)}
              onPublish={publishWordScore}
            />
          ) : null}
        </div>
      </Dialog>

      <Dialog open={boardOpen} onClose={() => setBoardOpen(false)} title="Clasificación de hoy">
        <LeaderboardList rows={leaderboard} />
      </Dialog>
    </div>
  );
}
