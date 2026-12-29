"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { LetterKeyboard } from "@/components/keyboard/LetterKeyboard";
import { Chip } from "@/components/shared/Chip";
import { ClockIcon } from "@/components/shared/icons";
import { primaryButtonClass } from "@/components/shared/styles";
import { useNow } from "@/hooks/use-now";
import type { useReveal } from "@/hooks/use-reveal";
import { formatElapsed } from "@/lib/date/format";
import { isStorageAvailable } from "@/lib/storage/local-store";
import {
  HINT_UNLOCK_AFTER_GUESSES,
  MAX_ATTEMPTS,
  applyGuess,
  buildKeyboardState,
  isHintUnlocked,
  validateGuess,
} from "@/modules/word-game";
import type { SavedWordGame } from "@/modules/word-game/saved-game";
import { HintPanel } from "./HintPanel";
import { WordBoard } from "./WordBoard";

const noopSubscribe = () => () => {};

/** Tiempo de la partida: corre desde el primer intento y se detiene al terminar. */
export function useWordElapsed(game: SavedWordGame | null): number {
  const now = useNow();
  if (!game || game.startedAt === null) return 0;
  return Math.max(0, (game.finishedAt ?? now?.getTime() ?? game.startedAt) - game.startedAt);
}

type WordPlayAreaProps = {
  answer: string;
  hint: string;
  game: SavedWordGame;
  elapsedMs: number;
  reveal: ReturnType<typeof useReveal>;
  onSubmit: (next: SavedWordGame) => void;
  onShowResult: () => void;
  /** Contenido extra en la fila de intentos. */
  toolbar?: ReactNode;
};

export function WordPlayArea({
  answer,
  hint,
  game,
  elapsedMs,
  reveal,
  onSubmit,
  onShowResult,
  toolbar,
}: WordPlayAreaProps) {
  const length = Array.from(answer).length;
  const playing = game.status === "playing";
  const canSave = useSyncExternalStore(noopSubscribe, isStorageAvailable, () => true);
  const [current, setCurrent] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const messageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      answer,
    );
    reveal.start(game.guesses.length);
    onSubmit({
      v: 1,
      guesses: next.guesses,
      status: next.status,
      startedAt: game.startedAt ?? timestamp,
      finishedAt: next.status === "playing" ? null : timestamp,
    });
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

  const attemptLabel = playing
    ? `Intento ${game.guesses.length + 1}/${MAX_ATTEMPTS}`
    : `${game.guesses.length}/${MAX_ATTEMPTS} intentos`;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Chip>{attemptLabel}</Chip>
        {game.startedAt !== null ? (
          <Chip>
            <ClockIcon size={16} />
            <span className="tabular-nums">{formatElapsed(elapsedMs)}</span>
          </Chip>
        ) : null}
        {toolbar}
      </div>

      <HintPanel
        hint={hint}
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

      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={playing ? () => handleKey("ENTER") : onShowResult}
        className={`${primaryButtonClass} w-full justify-center ${playing ? "text-lg" : ""}`}
      >
        {playing ? "Comprobar palabra" : "Ver resultado"}
      </button>
    </>
  );
}
