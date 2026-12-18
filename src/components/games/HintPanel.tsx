"use client";

import { useState } from "react";
import { Chip } from "@/components/shared/Chip";
import { BulbIcon, LockIcon } from "@/components/shared/icons";

type HintPanelProps = {
  hint: string;
  unlocked: boolean;
  unlockAttempt: number;
};

export function HintPanel({ hint, unlocked, unlockAttempt }: HintPanelProps) {
  const [open, setOpen] = useState(false);

  if (!unlocked) {
    return (
      <Chip>
        <LockIcon size={16} />
        Pista: se desbloquea en el intento {unlockAttempt}
      </Chip>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="border-line bg-c3 text-on-accent shadow-hard inline-flex w-fit items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-[13px] font-bold"
      >
        <BulbIcon size={16} />
        {open ? "Ocultar pista" : "Ver pista"}
      </button>
      {open ? (
        <p className="border-line bg-surface rounded-2xl border-2 px-4 py-3 text-sm leading-snug">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
