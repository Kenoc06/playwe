"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { primaryButtonClass } from "@/components/shared/styles";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

/** Ventana modal nativa: el navegador gestiona el foco y la tecla Escape. */
export function Dialog({ open, onClose, title, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      className="border-line bg-surface text-ink shadow-hard-lg m-auto max-h-[90dvh] w-[min(92vw,26rem)] overflow-y-auto rounded-3xl border-2 p-6 backdrop:bg-black/60"
    >
      <h2 id={titleId} className="font-display mb-4 text-2xl font-extrabold">
        {title}
      </h2>
      {children}
      <button
        type="button"
        onClick={() => ref.current?.close()}
        className={`${primaryButtonClass} mt-6 w-full justify-center`}
      >
        Cerrar
      </button>
    </dialog>
  );
}
