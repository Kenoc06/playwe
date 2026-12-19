import type { CrosswordBoard } from "./types";

/** Comprueba un tablero de forma independiente al generador. Devuelve la lista de problemas (vacía = válido). */
export function validateBoard(board: CrosswordBoard): string[] {
  const problems: string[] = [];
  const { width, height, rows, entries } = board;
  const grid = rows.map((row) => [...row]);

  if (grid.length !== height || grid.some((row) => row.length !== width)) {
    return ["Las dimensiones no coinciden con las filas del tablero."];
  }

  const at = (row: number, column: number): string => grid[row]?.[column] ?? "#";
  const owners = new Map<string, number[]>();

  entries.forEach((entry, index) => {
    if (entry.word.length !== entry.length) {
      problems.push(`La longitud de ${entry.word} no coincide.`);
    }
    for (let i = 0; i < entry.length; i++) {
      const r = entry.row + (entry.orientation === "down" ? i : 0);
      const c = entry.column + (entry.orientation === "across" ? i : 0);
      if (at(r, c) !== entry.word.charAt(i)) {
        problems.push(
          `${entry.word} no coincide con el tablero en la fila ${r + 1}, columna ${c + 1}.`,
        );
      }
      const key = `${r},${c}`;
      owners.set(key, [...(owners.get(key) ?? []), index]);
    }
  });

  const runs = new Set<string>();
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (at(r, c) === "#") continue;
      if (!owners.has(`${r},${c}`)) {
        problems.push(`Hay una letra sin palabra en la fila ${r + 1}, columna ${c + 1}.`);
      }
      if (at(r, c - 1) === "#") {
        let end = c;
        while (at(r, end + 1) !== "#") end += 1;
        if (end > c) runs.add(`across:${r}:${c}:${end - c + 1}`);
      }
      if (at(r - 1, c) === "#") {
        let end = r;
        while (at(end + 1, c) !== "#") end += 1;
        if (end > r) runs.add(`down:${r}:${c}:${end - r + 1}`);
      }
    }
  }

  const declared = new Set(entries.map((e) => `${e.orientation}:${e.row}:${e.column}:${e.length}`));
  for (const run of runs) {
    if (!declared.has(run)) problems.push(`Se forma una palabra no declarada (${run}).`);
  }
  for (const item of declared) {
    if (!runs.has(item))
      problems.push(`La palabra declarada ${item} no es una secuencia completa.`);
  }

  const parent = entries.map((_, index) => index);
  const find = (x: number): number => {
    let root = x;
    while (parent[root] !== root) root = parent[root];
    return root;
  };
  for (const list of owners.values()) {
    for (let i = 1; i < list.length; i++) parent[find(list[i])] = find(list[0]);
  }
  if (new Set(entries.map((_, index) => find(index))).size > 1) {
    problems.push("El tablero no está conectado.");
  }
  entries.forEach((entry, index) => {
    const crosses = [...owners.values()].some((list) => list.length > 1 && list.includes(index));
    if (!crosses) problems.push(`${entry.word} no tiene ninguna intersección.`);
  });

  const expected = new Map<string, number>();
  let counter = 0;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (entries.some((e) => e.row === r && e.column === c)) {
        counter += 1;
        expected.set(`${r},${c}`, counter);
      }
    }
  }
  for (const entry of entries) {
    if (expected.get(`${entry.row},${entry.column}`) !== entry.number) {
      problems.push(`La numeración de ${entry.word} es incorrecta.`);
    }
  }

  return problems;
}

/** Versión en texto del tablero, para ver el resultado en la consola. */
export function renderBoardText(board: CrosswordBoard): string {
  return board.rows
    .map((row) => [...row].map((letter) => (letter === "#" ? "." : letter)).join(" "))
    .join("\n");
}
