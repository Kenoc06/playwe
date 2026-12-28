"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LetterKeyboard } from "@/components/keyboard/LetterKeyboard";
import { Dialog } from "@/components/modals/Dialog";
import { Chip } from "@/components/shared/Chip";
import { ClockIcon } from "@/components/shared/icons";
import { primaryButtonClass } from "@/components/shared/styles";
import { useNow } from "@/hooks/use-now";
import { formatChallengeDateLabel, formatElapsed } from "@/lib/date/format";
import { isStorageAvailable, readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import {
  HINT_UNLOCK_AFTER_GUESSES,
  MAX_ATTEMPTS,
  applyGuess,
  buildKeyboardState,
  isHintUnlocked,
  validateGuess,
} from "@/modules/word-game";
import {
  EMPTY_SAVED_GAME,
  loadSavedGame,
  wordGameKey,
  wordPublishedKey,
  type SavedWordGame,
} from "@/modules/word-game/saved-game";
import type { DailyWord } from "@/schemas/word";
import { HintPanel } from "./HintPanel";
import { WordBoard } from "./WordBoard";
import { WordResult } from "./WordResult";

import type { LeaderboardRow } from "@/schemas/leaderboard";
import { LeaderboardList } from "./LeaderboardList";
import { PublishScore } from "./PublishScore";
import { publishWordScore } from "@/app/(site)/palabra/actions";
import { useActiveTime } from "@/hooks/use-active-time";
import { useReveal } from "@/hooks/use-reveal";

const noopSubscribe = () => () => {};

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
  const canSave = useSyncExternalStore(noopSubscribe, isStorageAvailable, () => true);

  const now = useNow();
  const [current, setCurrent] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(true);
  const [boardOpen, setBoardOpen] = useState(false);
  const messageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const playing = game.status === "playing";
  const reveal = useReveal(length * 180 + 500);
  useActiveTime(storageKey, playing && game.startedAt !== null, (move) => {
    const latest = loadSavedGame(readRaw(storageKey), length);
    if (!latest || latest.status !== "playing" || latest.startedAt === null) return;
    const startedAt = move(latest.startedAt);
    if (startedAt !== latest.startedAt) {
      writeRaw(storageKey, JSON.stringify({ ...latest, startedAt }));
    }
  });

  function showMessage(text: string) {
    setMessage(text);
    if (messageTimer.current) clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(null), 2000);
  }

  function submit() {
    const validation = validateGuess(current, length);
    if (!validation.ok) {
      showMessage(validation.reason === "length" ? "Faltan letras" : "Solo se permiten letras");
      return;
    }

    const timestamp = Date.now();
    const next = applyGuess(
      { guesses: game.guesses, status: game.status },
      validation.word,
      challenge.word,
    );
    const saved: SavedWordGame = {
      v: 1,
      guesses: next.guesses,
      status: next.status,
      startedAt: game.startedAt ?? timestamp,
      finishedAt: next.status === "playing" ? null : timestamp,
    };
    reveal.start(game.guesses.length);
    writeRaw(storageKey, JSON.stringify(saved));
    setCurrent("");
  }

  function handleKey(key: string) {
    if (!playing) return;
    if (key === "ENTER") {
      submit();
    } else if (key === "BACKSPACE") {
      setCurrent((value) => Array.from(value).slice(0, -1).join(""));
    } else if (/^[A-ZÑ]$/.test(key)) {
      setCurrent((value) => (Array.from(value).length < length ? value + key : value));
    }
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest("button, a, input, textarea, select, dialog")
    ) {
      return;
    }
    const key = event.key.toUpperCase();
    if (key === "ENTER" || key === "BACKSPACE" || /^[A-ZÑ]$/.test(key)) {
      event.preventDefault();
      handleKey(key);
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (messageTimer.current) clearTimeout(messageTimer.current);
    };
  }, []);

  const elapsedMs =
    game.startedAt === null
      ? 0
      : (game.finishedAt ?? now?.getTime() ?? game.startedAt) - game.startedAt;

  const attemptLabel = playing
    ? `Intento ${game.guesses.length + 1}/${MAX_ATTEMPTS}`
    : `${game.guesses.length}/${MAX_ATTEMPTS} intentos`;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 pt-3 md:pt-6">
      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Adivina la palabra
        </h1>
        <p className="text-mute text-sm font-medium">{formatChallengeDateLabel(challenge.date)}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Chip>{attemptLabel}</Chip>
        {isPast ? <Chip>Fecha anterior · no afecta tu racha</Chip> : null}
        {game.startedAt !== null ? (
          <Chip>
            <ClockIcon size={16} />
            <span className="tabular-nums">{formatElapsed(elapsedMs)}</span>
          </Chip>
        ) : null}
        {isPast ? null : (
          <button
            type="button"
            onClick={() => setBoardOpen(true)}
            className="border-line bg-c1 text-on-accent shadow-hard ml-auto rounded-xl border-2 px-3 py-1.5 text-sm font-bold active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            Clasificación
          </button>
        )}
      </div>

      <HintPanel
        hint={challenge.hint}
        unlocked={isHintUnlocked(game.guesses.length)}
        unlockAttempt={HINT_UNLOCK_AFTER_GUESSES + 1}
      />

      {canSave ? null : (
        <p
          role="note"
          className="border-line bg-c3 text-on-accent rounded-xl border-2 px-3 py-2 text-sm font-medium"
        >
          Tu navegador no permite guardar el progreso: si recargas o cierras la página, se perderá
          la partida.
        </p>
      )}

      <p role="status" aria-live="polite" className="min-h-6 text-center text-sm font-bold">
        {message}
      </p>

      <WordBoard
        length={length}
        guesses={game.guesses}
        current={current}
        playing={playing}
        revealRow={reveal.index}
      />

      <LetterKeyboard
        states={buildKeyboardState(reveal.active ? game.guesses.slice(0, -1) : game.guesses)}
        onKey={handleKey}
        disabled={!playing}
      />

      {playing ? (
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => handleKey("ENTER")}
          className={`${primaryButtonClass} w-full justify-center text-lg`}
        >
          Comprobar palabra
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className={`${primaryButtonClass} w-full justify-center`}
        >
          Ver resultado
        </button>
      )}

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
