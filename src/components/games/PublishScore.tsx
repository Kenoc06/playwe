"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { primaryButtonClass } from "@/components/shared/styles";
import { readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import type { PublishResult } from "@/schemas/leaderboard";

type PublishScoreProps = {
  date: string;
  attempts: number;
  completionMs: number;
  /** Clave local donde se recuerda que ya se publicó. */
  storageKey: string;
  onPublish: (input: {
    date: string;
    name: string;
    attempts: number;
    completionMs: number;
  }) => Promise<PublishResult>;
};

export function PublishScore({
  date,
  attempts,
  completionMs,
  storageKey,
  onPublish,
}: PublishScoreProps) {
  const router = useRouter();
  const inputId = useId();
  const published = useSyncExternalStore(
    subscribeToStore,
    () => readRaw(storageKey),
    () => null,
  );
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (published) {
    return (
      <p className="border-line bg-surface-2 rounded-2xl border-2 px-4 py-3 text-sm">
        Tu resultado ya está publicado como <strong>{published}</strong>.
      </p>
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await onPublish({ date, name, attempts, completionMs });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      writeRaw(storageKey, name.trim());
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-bold">
        ¿Quieres publicar tu resultado? Elige un nombre público
      </label>
      <input
        id={inputId}
        type="text"
        required
        minLength={3}
        maxLength={20}
        autoComplete="nickname"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Entre 3 y 20 caracteres"
        className="border-line bg-surface text-ink placeholder:text-mute rounded-xl border-2 px-3 py-2"
      />
      {error ? (
        <p role="alert" className="text-sm font-bold">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className={`${primaryButtonClass} justify-center disabled:opacity-50`}
      >
        {pending ? "Publicando…" : "Publicar en la clasificación"}
      </button>
    </form>
  );
}
