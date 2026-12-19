"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LetterKeyboard } from "@/components/keyboard/LetterKeyboard";
import { Chip } from "@/components/shared/Chip";
import { ClockIcon } from "@/components/shared/icons";
import { useNow } from "@/hooks/use-now";
import { formatChallengeDateLabel, formatElapsed } from "@/lib/date/format";
import { isStorageAvailable, readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import { buildBoardModel } from "@/modules/crossword-game/board-model";
import {
  createInitialState,
  currentEntry,
  lockedCells,
  reduceGame,
  type Cursor,
  type Direction,
  type GameAction,
} from "@/modules/crossword-game/game";
import {
  elapsedMs,
  normalizeLetter,
  parseProgress,
  progressStorageKey,
  serializeProgress,
} from "@/modules/crossword-game/progress";
import type { CrosswordPuzzle } from "@/schemas/crossword";
import { ClueList } from "./crossword/ClueList";
import { CrosswordGrid } from "./crossword/CrosswordGrid";

const noopSubscribe = () => () => {};

const ARROWS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const toolButtonClass =
  "border-line bg-surface text-ink shadow-hard rounded-xl border-2 px-3 py-2 text-sm font-bold active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

export function CrosswordGame({ puzzle }: { puzzle: CrosswordPuzzle }) {
  const model = useMemo(() => buildBoardModel(puzzle), [puzzle]);
  const storageKey = progressStorageKey(puzzle.challengeDate);

  const raw = useSyncExternalStore(
    subscribeToStore,
    () => readRaw(storageKey),
    () => null,
  );
  const progress = useMemo(() => parseProgress(raw, model), [raw, model]);
  const canSave = useSyncExternalStore(noopSubscribe, isStorageAvailable, () => true);

  const now = useNow();
  const initialCursor = useMemo(
    () => createInitialState(model, progress).cursor,
    [model, progress],
  );
  const [movedCursor, setMovedCursor] = useState<Cursor | null>(null);
  const cursor = movedCursor ?? initialCursor;

  const [message, setMessage] = useState<string | null>(null);
  const messageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finished = progress.finishedAt !== null;

  function showMessage(text: string) {
    setMessage(text);
    if (messageTimer.current) clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(null), 2000);
  }

  function dispatch(action: GameAction) {
    const next = reduceGame(model, { progress, cursor, justCompleted: [] }, action);
    if (next.progress !== progress) writeRaw(storageKey, serializeProgress(next.progress));
    setMovedCursor(next.cursor);

    if (next.progress.finishedAt !== null && progress.finishedAt === null) {
      showMessage("¡Crucigrama completado!");
    } else if (next.justCompleted.length > 0) {
      showMessage("¡Palabra correcta!");
    }
  }

  function handleKey(key: string) {
    if (finished) return;
    if (key === "BACKSPACE") dispatch({ type: "backspace" });
    else dispatch({ type: "letter", letter: key, now: Date.now() });
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest("input, textarea, select, dialog, [contenteditable='true']")
    ) {
      return;
    }

    const direction = ARROWS[event.key];
    if (direction) {
      event.preventDefault();
      dispatch({ type: "move", direction });
      return;
    }
    if (event.key === "Backspace") {
      event.preventDefault();
      handleKey("BACKSPACE");
      return;
    }
    const letter = normalizeLetter(event.key);
    if (letter) {
      event.preventDefault();
      handleKey(letter);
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

  const active = currentEntry(model, cursor);
  const activeKeys = useMemo(
    () => new Set(active ? (model.entryCells.get(active.id) ?? []) : []),
    [model, active],
  );
  const lockedKeys = useMemo(
    () => lockedCells(model, progress.completedEntryIds),
    [model, progress.completedEntryIds],
  );
  const completedIds = useMemo(
    () => new Set(progress.completedEntryIds),
    [progress.completedEntryIds],
  );

  const elapsed = elapsedMs(progress, now?.getTime() ?? progress.startedAt ?? 0);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 pt-3 md:pt-6">
      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Crucigrama
        </h1>
        <p className="text-mute text-sm font-medium">
          {formatChallengeDateLabel(puzzle.challengeDate)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Chip>
          {progress.completedEntryIds.length}/{model.entries.length} palabras
        </Chip>
        {progress.startedAt !== null ? (
          <Chip>
            <ClockIcon size={16} />
            <span className="tabular-nums">{formatElapsed(elapsed)}</span>
          </Chip>
        ) : null}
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

      <p role="status" aria-live="polite" className="min-h-6 text-center text-sm font-bold">
        {message}
      </p>

      {finished ? (
        <p className="border-line bg-correct text-on-accent shadow-hard rounded-2xl border-2 px-4 py-3 text-center font-bold">
          ¡Crucigrama completado en {formatElapsed(elapsed)}!
        </p>
      ) : null}

      <div className="border-line bg-surface min-h-16 rounded-2xl border-2 px-3 py-2">
        {active ? (
          <p className="leading-snug">
            <span className="text-c1 font-bold">
              {active.number} {active.orientation === "across" ? "Horizontal" : "Vertical"}
            </span>
            <span className="text-mute"> · </span>
            {active.clue}
            <span className="text-mute block text-xs">{active.reference}</span>
          </p>
        ) : null}
      </div>

      <CrosswordGrid
        model={model}
        letters={progress.letters}
        cursor={cursor}
        activeKeys={activeKeys}
        lockedKeys={lockedKeys}
        onSelectCell={(row, column) => dispatch({ type: "select-cell", row, column })}
      />

      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className={toolButtonClass}
          onClick={() => dispatch({ type: "jump", step: -1 })}
        >
          ← Pista anterior
        </button>
        <button
          type="button"
          className={toolButtonClass}
          onClick={() => dispatch({ type: "toggle-orientation" })}
        >
          Cambiar dirección
        </button>
        <button
          type="button"
          className={toolButtonClass}
          onClick={() => dispatch({ type: "jump", step: 1 })}
        >
          Pista siguiente →
        </button>
      </div>

      <LetterKeyboard states={{}} onKey={handleKey} disabled={finished} hideEnter />

      <div className="pt-4">
        <ClueList
          entries={model.entries}
          activeEntryId={active?.id ?? null}
          completedIds={completedIds}
          onSelectEntry={(entryId) => dispatch({ type: "select-entry", entryId })}
        />
      </div>
    </div>
  );
}
