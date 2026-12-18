"use client";

import { useState, useTransition } from "react";
import { guessDailyCharacter } from "@/app/personajes/actions";
import { Chip } from "@/components/shared/Chip";
import { formatChallengeDateLabel } from "@/lib/date/format";
import type { CharacterGuessResult, CharacterName } from "@/schemas/character";
import { CharacterSearch } from "./CharacterSearch";
import { GuessRow } from "./GuessRow";

export function CharacterGame({ date, names }: { date: string; names: CharacterName[] }) {
  const [guesses, setGuesses] = useState<CharacterGuessResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const solved = guesses.some((guess) => guess.correct);

  function onSelect(characterId: string) {
    setError(null);
    startTransition(async () => {
      const response = await guessDailyCharacter({ date, characterId });
      if (!response.ok) {
        setError(response.message);
        return;
      }
      setGuesses((previous) => [response.result, ...previous]);
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 pt-3 md:pt-6">
      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Character Dle
        </h1>
        <p className="text-mute text-sm font-medium">{formatChallengeDateLabel(date)}</p>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <Chip>= Verde: igual</Chip>
        <Chip>≈ Amarillo: coincide en parte</Chip>
        <Chip>✕ Rojo: no coincide</Chip>
      </div>

      {solved ? (
        <p
          role="status"
          className="border-line bg-c2 text-on-accent rounded-2xl border-2 px-4 py-3 font-bold"
        >
          ¡Lo lograste en {guesses.length} {guesses.length === 1 ? "intento" : "intentos"}!
        </p>
      ) : (
        <CharacterSearch names={names} onSelect={onSelect} disabled={pending} />
      )}

      {error ? (
        <p role="alert" className="text-sm font-bold">
          {error}
        </p>
      ) : null}

      <ol className="flex flex-col gap-3">
        {guesses.map((guess, index) => (
          <GuessRow
            key={`${guesses.length - index}`}
            result={guess}
            number={guesses.length - index}
          />
        ))}
      </ol>
    </div>
  );
}
