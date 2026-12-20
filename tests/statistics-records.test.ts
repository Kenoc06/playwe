import { describe, expect, it } from "vitest";
import {
  collectRecords,
  decodeRecords,
  encodeRecords,
  type RecordSource,
} from "../src/modules/statistics";

function sourceFrom(entries: Record<string, string>): RecordSource {
  return {
    listKeys: (prefix) => Object.keys(entries).filter((key) => key.startsWith(prefix)),
    read: (key) => entries[key] ?? null,
  };
}

const guesses = (count: number) => Array.from({ length: count }, () => ({}));

const wordSave = (
  status: "playing" | "won" | "lost",
  count: number,
  startedAt: number | null,
  finishedAt: number | null,
) => JSON.stringify({ v: 1, guesses: guesses(count), status, startedAt, finishedAt });

const characterSave = (
  status: "playing" | "won",
  count: number,
  startedAt: number | null,
  finishedAt: number | null,
) =>
  JSON.stringify({ v: 1, guesses: guesses(count), status, startedAt, finishedAt, sheet: null });

const crosswordSave = (startedAt: number | null, finishedAt: number | null) =>
  JSON.stringify({ version: 1, letters: {}, completedEntryIds: [], startedAt, finishedAt });

describe("collectRecords", () => {
  it("convierte una palabra ganada en un resultado", () => {
    const records = collectRecords(
      sourceFrom({ "playwe:v1:word:2026-12-18": wordSave("won", 3, 1000, 61000) }),
    );
    expect(records).toEqual([
      {
        mode: "word",
        date: "2026-12-18",
        result: "won",
        attempts: 3,
        timeMs: 60000,
        finishedAt: 61000,
      },
    ]);
  });

  it("convierte una palabra perdida", () => {
    const [record] = collectRecords(
      sourceFrom({ "playwe:v1:word:2026-12-18": wordSave("lost", 7, 1000, 301000) }),
    );
    expect(record.result).toBe("lost");
    expect(record.attempts).toBe(7);
    expect(record.timeMs).toBe(300000);
  });

  it("lee el personaje y el crucigrama", () => {
    const records = collectRecords(
      sourceFrom({
        "playwe:v1:character:2026-12-18": characterSave("won", 4, 2000, 92000),
        "playwe:v1:crossword:2026-12-18": crosswordSave(3000, 183000),
      }),
    );
    expect(records.map((record) => [record.mode, record.attempts, record.timeMs])).toEqual([
      ["character", 4, 90000],
      ["crossword", null, 180000],
    ]);
  });

  it("ignora las partidas en curso", () => {
    const records = collectRecords(
      sourceFrom({
        "playwe:v1:word:2026-12-18": wordSave("playing", 2, 1000, null),
        "playwe:v1:character:2026-12-18": characterSave("playing", 2, 1000, null),
        "playwe:v1:crossword:2026-12-18": crosswordSave(1000, null),
      }),
    );
    expect(records).toEqual([]);
  });

  it("ignora otras claves y fechas inválidas", () => {
    const records = collectRecords(
      sourceFrom({
        "playwe:v1:word-published:2026-12-18": wordSave("won", 3, 1000, 2000),
        "playwe:v1:word:abc": wordSave("won", 3, 1000, 2000),
        "playwe:v1:word:2026-02-30": wordSave("won", 3, 1000, 2000),
      }),
    );
    expect(records).toEqual([]);
  });

  it("ignora datos dañados o de otra versión", () => {
    const records = collectRecords(
      sourceFrom({
        "playwe:v1:word:2026-12-17": "{no es json",
        "playwe:v1:word:2026-12-18": JSON.stringify({ v: 2, status: "won", guesses: [] }),
        "playwe:v1:crossword:2026-12-18": JSON.stringify({ version: 9, finishedAt: 1 }),
      }),
    );
    expect(records).toEqual([]);
  });

  it("ordena por fecha y, dentro de una fecha, por modo", () => {
    const records = collectRecords(
      sourceFrom({
        "playwe:v1:character:2026-12-17": characterSave("won", 2, 1, 2),
        "playwe:v1:word:2026-12-18": wordSave("won", 2, 1, 2),
        "playwe:v1:crossword:2026-12-17": crosswordSave(1, 2),
        "playwe:v1:word:2026-12-17": wordSave("won", 2, 1, 2),
      }),
    );
    expect(records.map((record) => `${record.date}:${record.mode}`)).toEqual([
      "2026-12-17:word",
      "2026-12-17:character",
      "2026-12-17:crossword",
      "2026-12-18:word",
    ]);
  });
});

describe("encodeRecords / decodeRecords", () => {
  it("ida y vuelta", () => {
    const records = collectRecords(
      sourceFrom({ "playwe:v1:word:2026-12-18": wordSave("won", 3, 1000, 61000) }),
    );
    expect(decodeRecords(encodeRecords(records))).toEqual(records);
  });

  it("tolera texto vacío o dañado", () => {
    expect(decodeRecords("")).toEqual([]);
    expect(decodeRecords("no es json")).toEqual([]);
    expect(decodeRecords('{"a":1}')).toEqual([]);
  });
});