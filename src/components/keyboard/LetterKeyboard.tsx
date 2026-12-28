"use client";

import { BackspaceIcon } from "@/components/shared/icons";
import { cn } from "@/utils/cn";

export type KeyStatus = "correct" | "present" | "absent";

const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
] as const;

const STATUS_CLASS: Record<KeyStatus, string> = {
  correct: "bg-correct text-on-accent",
  present: "bg-present text-on-accent",
    absent: "border-transparent bg-transparent text-mute opacity-35",
};

const STATUS_LABEL: Record<KeyStatus, string> = {
  correct: "en su posición",
  present: "en otra posición",
  absent: "no está",
};

type LetterKeyboardProps = {
  states: Readonly<Record<string, KeyStatus>>;
  onKey: (key: string) => void;
  disabled?: boolean;
  /** Oculta la tecla Enter (el crucigrama no confirma intentos). */
  hideEnter?: boolean;
};

export function LetterKeyboard({
  states,
  onKey,
  disabled = false,
  hideEnter = false,
}: LetterKeyboardProps) {
  return (
    <div role="group" aria-label="Teclado" className="flex flex-col gap-2">
      {ROWS.map((row) => {
        const keys = hideEnter ? row.filter((key) => key !== "ENTER") : row;
        return (
          <div key={row.join("")} className="flex gap-1.5">
            {keys.map((key) => {
              const wide = key === "ENTER" || key === "BACKSPACE";
              const status = states[key];
              const label =
                key === "ENTER"
                  ? "Enviar intento"
                  : key === "BACKSPACE"
                    ? "Borrar"
                    : status
                      ? `${key}, ${STATUS_LABEL[status]}`
                      : key;

              return (
                <button
                  key={key}
                  type="button"
                  aria-label={label}
                  disabled={disabled}
                  // Evita que la tecla toque quede enfocada y se active de nuevo con Enter.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onKey(key)}
                  className={cn(
                    "grid h-13 min-w-0 place-items-center rounded-[10px] border-2 font-bold active:translate-y-0.75 active:shadow-none disabled:pointer-events-none disabled:opacity-50",
                    wide ? "flex-[1.6] text-xs" : "flex-1 text-base",
                    status !== "absent" && "border-line shadow-[0_3px_0_var(--line)]",
                    status ? STATUS_CLASS[status] : "bg-surface-2 text-ink",
                  )}
                >
                  {key === "BACKSPACE" ? <BackspaceIcon /> : key}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
