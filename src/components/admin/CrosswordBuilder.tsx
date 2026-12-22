"use client";

import { useMemo, useState, useTransition } from "react";
import {
  generateCrosswordAction,
  rebuildCrosswordAction,
  saveCrosswordBoardAction,
} from "@/app/admin-panel/(panel)/crucigramas/actions";
import { primaryButtonClass } from "@/components/shared/styles";
import type { PlacementInput } from "@/modules/crossword-game";
import type { PreviewResult } from "@/services/admin-crossword-service";
import { BoardPreview } from "./BoardPreview";
import { adminCardClass, adminInputClass } from "./styles";

export type BuilderWord = {
  id: string;
  word: string;
  clue: string;
  reference: string;
  usedBy: number;
};

type Props = {
  /** Palabras del banco que se pueden usar (no borradores). */
  bank: BuilderWord[];
  /** Si se edita un crucigrama que ya existe. */
  crosswordId?: string;
  initialWordIds?: string[];
  initialPreview?: PreviewResult;
};

const MAX_LISTED = 60;
const secondaryButton = "border-line rounded-2xl border-2 px-5 py-3 font-bold disabled:opacity-60";

export function CrosswordBuilder({
  bank,
  crosswordId,
  initialWordIds = [],
  initialPreview,
}: Props) {
  const [selected, setSelected] = useState<string[]>(initialWordIds);
  const [query, setQuery] = useState("");
  const [onlyUnused, setOnlyUnused] = useState(false);
  const [seed, setSeed] = useState(1);
  const [preview, setPreview] = useState<PreviewResult | null>(initialPreview ?? null);
  const [draft, setDraft] = useState<PlacementInput[]>(
    initialPreview && initialPreview.ok ? initialPreview.placements : [],
  );
  const [edited, setEdited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const byId = useMemo(() => new Map(bank.map((w) => [w.id, w])), [bank]);
  const countOk = selected.length === 6 || selected.length === 7;

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleUpperCase("es");
    return bank.filter((w) => {
      if (onlyUnused && w.usedBy > 0) return false;
      if (!needle) return true;
      return w.word.includes(needle) || w.clue.toLocaleUpperCase("es").includes(needle);
    });
  }, [bank, query, onlyUnused]);

  function toggle(id: string) {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      return current.length >= 7 ? current : [...current, id];
    });
    // Con otras palabras, el tablero anterior ya no sirve.
    setPreview(null);
    setDraft([]);
    setEdited(false);
    setError(null);
  }

  function applyResult(result: PreviewResult) {
    setPreview(result);
    setDraft(result.ok ? result.placements : []);
  }

  function generate(nextSeed: number) {
    setError(null);
    setSeed(nextSeed);
    setEdited(false);
    startTransition(async () => {
      applyResult(await generateCrosswordAction({ wordIds: selected, seed: nextSeed }));
    });
  }

  function rebuild() {
    setError(null);
    setEdited(true);
    startTransition(async () => {
      applyResult(await rebuildCrosswordAction({ wordIds: selected, placements: draft }));
    });
  }

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await saveCrosswordBoardAction({
        crosswordId: crosswordId ?? null,
        wordIds: selected,
        placements: draft,
        origin: edited ? "edited" : "generated",
      });
      // Si todo sale bien, la acción redirige y esta línea no se llega a ejecutar.
      if (result?.error) setError(result.error);
    });
  }

  function patchDraft(index: number, patch: Partial<PlacementInput>) {
    setDraft((current) => current.map((p) => (p.wordIndex === index ? { ...p, ...patch } : p)));
  }

  const board = preview && preview.ok ? preview.board : null;
  const problems = preview ? preview.problems : [];
  const canSave =
    !!board && board.entries.length === selected.length && problems.length === 0 && !pending;

  return (
    <div className="flex flex-col gap-6">
      <section className={`${adminCardClass} flex flex-col gap-4`} aria-labelledby="eleccion">
        <h2 id="eleccion" className="font-display text-xl font-extrabold">
          1. Elige 6 o 7 palabras{" "}
          <span className="text-mute text-sm font-normal">({selected.length} elegidas)</span>
        </h2>

        {selected.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Palabras elegidas">
            {selected.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => toggle(id)}
                  className="border-line bg-surface rounded-full border-2 px-3 py-1 text-sm font-bold"
                  aria-label={`Quitar ${byId.get(id)?.word ?? ""}`}
                >
                  {byId.get(id)?.word ?? "?"} ✕
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-48 flex-1 flex-col gap-1.5 text-sm font-bold">
            Buscar en el banco
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Palabra o adivinanza"
              autoComplete="off"
              className={adminInputClass}
            />
          </label>
          <label className="border-line bg-surface flex items-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold">
            <input
              type="checkbox"
              checked={onlyUnused}
              onChange={(event) => setOnlyUnused(event.target.checked)}
              className="size-5"
            />
            Solo sin usar
          </label>
        </div>

        <ul className="border-line max-h-96 overflow-y-auto rounded-2xl border-2">
          {filtered.slice(0, MAX_LISTED).map((w) => {
            const checked = selected.includes(w.id);
            const blocked = !checked && selected.length >= 7;
            return (
              <li key={w.id} className="border-line border-b-2 last:border-b-0">
                <label
                  className={`flex items-start gap-3 px-3 py-2 ${blocked ? "opacity-50" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={blocked}
                    onChange={() => toggle(w.id)}
                    className="mt-1 size-5 shrink-0"
                  />
                  <span className="min-w-0">
                    <span className="font-display font-extrabold tracking-wider">{w.word}</span>
                    {w.usedBy > 0 ? (
                      <span className="text-mute ml-2 text-xs font-bold">usada {w.usedBy}×</span>
                    ) : null}
                    <span className="text-mute block text-sm">
                      {w.clue} ({w.reference})
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
          {filtered.length === 0 ? (
            <li className="text-mute px-3 py-3">Ninguna palabra coincide.</li>
          ) : null}
        </ul>
        {filtered.length > MAX_LISTED ? (
          <p className="text-mute text-sm">
            Se muestran {MAX_LISTED} de {filtered.length}. Afina la búsqueda para ver las demás.
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!countOk || pending}
            onClick={() => generate(1)}
            className={primaryButtonClass}
          >
            {pending ? "Generando…" : "Generar tablero"}
          </button>
          {board ? (
            <button
              type="button"
              disabled={!countOk || pending}
              onClick={() => generate(seed + 1)}
              className={secondaryButton}
            >
              Otra variante
            </button>
          ) : null}
          {!countOk ? (
            <span className="text-mute text-sm">Elige 6 o 7 palabras para generar.</span>
          ) : null}
        </div>
      </section>

      {preview ? (
        <section className={`${adminCardClass} flex flex-col gap-4`} aria-labelledby="tablero">
          <h2 id="tablero" className="font-display text-xl font-extrabold">
            2. Revisa el tablero
          </h2>

          {preview.ok ? (
            <>
              <p className="text-mute text-sm">
                {preview.board.width}×{preview.board.height} · {preview.board.intersections}{" "}
                intersecciones
                {preview.attempts ? ` · ${preview.attempts} intentos` : ""}
                {edited ? " · editado a mano" : ""}
              </p>
              <BoardPreview board={preview.board} />

              <details>
                <summary className="cursor-pointer font-bold">Mover palabras a mano</summary>
                <div className="mt-3 flex flex-col gap-3">
                  <p className="text-mute text-sm">
                    Cambia la dirección o la posición (fila y columna, desde 1) y pulsa Recalcular.
                    El tablero se vuelve a numerar y validar.
                  </p>
                  <ul className="flex flex-col gap-2">
                    {draft.map((p) => (
                      <li key={p.wordIndex} className="flex flex-wrap items-center gap-2">
                        <span className="font-display w-32 font-extrabold tracking-wider">
                          {byId.get(selected[p.wordIndex])?.word}
                        </span>
                        <select
                          aria-label="Dirección"
                          value={p.orientation}
                          onChange={(event) =>
                            patchDraft(p.wordIndex, {
                              orientation: event.target.value as "across" | "down",
                            })
                          }
                          className={`${adminInputClass} w-auto py-2`}
                        >
                          <option value="across">Horizontal</option>
                          <option value="down">Vertical</option>
                        </select>
                        <label className="flex items-center gap-1 text-sm">
                          Fila
                          <input
                            type="number"
                            value={p.row + 1}
                            onChange={(event) =>
                              patchDraft(p.wordIndex, { row: Number(event.target.value) - 1 })
                            }
                            className={`${adminInputClass} w-20 py-2`}
                          />
                        </label>
                        <label className="flex items-center gap-1 text-sm">
                          Columna
                          <input
                            type="number"
                            value={p.column + 1}
                            onChange={(event) =>
                              patchDraft(p.wordIndex, { column: Number(event.target.value) - 1 })
                            }
                            className={`${adminInputClass} w-20 py-2`}
                          />
                        </label>
                      </li>
                    ))}
                  </ul>
                  <div>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={rebuild}
                      className={secondaryButton}
                    >
                      Recalcular
                    </button>
                  </div>
                </div>
              </details>

              <div>
                <h3 className="font-bold">Pistas</h3>
                <ul className="text-sm">
                  {preview.board.entries
                    .slice()
                    .sort((a, b) =>
                      a.orientation === b.orientation
                        ? a.number - b.number
                        : a.orientation === "across"
                          ? -1
                          : 1,
                    )
                    .map((e) => {
                      const source = byId.get(selected[e.wordIndex]);
                      return (
                        <li key={`${e.orientation}${e.number}`} className="py-0.5">
                          <strong>
                            {e.number}
                            {e.orientation === "across" ? "H" : "V"}
                          </strong>{" "}
                          {e.word} ({e.length}) — {source?.clue} ({source?.reference})
                        </li>
                      );
                    })}
                </ul>
              </div>
            </>
          ) : null}

          {problems.length > 0 ? (
            <div role="alert" className="text-miss">
              <p className="font-bold">
                {preview.ok ? "El tablero no se puede guardar:" : "No se pudo generar el tablero:"}
              </p>
              <ul className="list-disc pl-5 text-sm">
                {problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
              {!preview.ok && preview.problematicWords.length > 0 ? (
                <p className="mt-1 text-sm font-bold">
                  Palabras a revisar: {preview.problematicWords.join(", ")}
                </p>
              ) : null}
            </div>
          ) : preview.ok ? (
            <p className="text-correct font-bold">
              El tablero es válido: conectado, numerado y sin choques.
            </p>
          ) : null}

          {preview.ok ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!canSave}
                onClick={save}
                className={primaryButtonClass}
              >
                {pending
                  ? "Guardando…"
                  : crosswordId
                    ? "Guardar cambios (vuelve a borrador)"
                    : "Guardar como borrador"}
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      {error ? (
        <p role="alert" className="text-miss font-bold">
          {error}
        </p>
      ) : null}
    </div>
  );
}
