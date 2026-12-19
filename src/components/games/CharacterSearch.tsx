"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { searchCharacters } from "@/modules/character-game";
import type { CharacterName } from "@/schemas/character";
import { cn } from "@/utils/cn";

type CharacterSearchProps = {
  names: readonly CharacterName[];
  onSelect: (characterId: string) => void;
  disabled?: boolean;
};

export function CharacterSearch({ names, onSelect, disabled = false }: CharacterSearchProps) {
  const baseId = useId();
  const listId = `${baseId}-list`;
  const inputId = `${baseId}-input`;

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  const results = useMemo(() => searchCharacters(names, query), [names, query]);
  const showList = open && results.length > 0;
  const activeIndex = Math.min(active, Math.max(results.length - 1, 0));

  function choose(characterId: string) {
    onSelect(characterId);
    setQuery("");
    setActive(0);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive(Math.min(activeIndex + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(Math.max(activeIndex - 1, 0));
    } else if (event.key === "Enter") {
      // Solo se aceptan personajes de la lista, nunca texto libre.
      event.preventDefault();
      const selected = showList ? results[activeIndex] : undefined;
      if (selected) choose(selected.id);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <label htmlFor={inputId} className="sr-only">
        Escribe el nombre de un personaje
      </label>
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList ? `${baseId}-opt-${activeIndex}` : undefined}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        disabled={disabled}
        value={query}
        placeholder="Escribe el nombre de un personaje"
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="border-line bg-surface text-ink shadow-hard placeholder:text-mute w-full rounded-xl border-2 px-4 py-3 text-base disabled:opacity-50"
      />

      {showList ? (
        <ul
          id={listId}
          role="listbox"
          className="border-line bg-surface shadow-hard-lg absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border-2"
        >
          {results.map((item, index) => (
            <li
              key={item.id}
              id={`${baseId}-opt-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              // Evita que el campo pierda el foco antes de registrar el toque.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(item.id)}
              className={cn("cursor-pointer px-3 py-3", index === activeIndex && "bg-surface-2")}
            >
              <span className="font-bold">{item.name}</span>
              {item.matchedAlias ? (
                <span className="text-mute ml-2 text-sm">también: {item.matchedAlias}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {open && query.trim() !== "" && results.length === 0 ? (
        <p role="status" className="text-mute mt-1 px-1 text-sm">
          No hay personajes con ese nombre.
        </p>
      ) : null}
    </div>
  );
}
