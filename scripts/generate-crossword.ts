import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { z } from "zod";
import {
  generateCrossword,
  normalizeWord,
  renderBoardText,
  validateBoard,
} from "../src/modules/crossword-game";
import type { CrosswordBoard } from "../src/modules/crossword-game";

const inputSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener el formato AAAA-MM-DD"),
  palabras: z
    .array(
      z.object({
        palabra: z.string().trim().min(1),
        adivinanza: z.string().trim().min(1).max(300),
        referencia: z.string().trim().min(1).max(120),
      }),
    )
    .min(6, "Se necesitan 6 o 7 palabras")
    .max(7, "Se necesitan 6 o 7 palabras"),
});

interface WordRow {
  word: string;
  clue: string;
  reference: string;
}

const quote = (value: string): string => `'${value.replace(/'/g, "''")}'`;

function fail(lines: string[]): never {
  for (const line of lines) console.error(line);
  process.exit(1);
}

function buildSql(date: string, board: CrosswordBoard, rows: WordRow[]): string {
  const wordValues = rows
    .map((r) => `    (${quote(r.word)}, ${quote(r.clue)}, ${quote(r.reference)}, 'published')`)
    .join(",\n");

  const entryValues = board.entries
    .map((e) => {
      const source = rows[e.wordIndex];
      return `    (${quote(source.word)}, ${quote(source.clue)}, ${quote(e.orientation)}, ${e.row}, ${e.column}, ${e.length}, ${e.number})`;
    })
    .join(",\n");

  const gridData = JSON.stringify({ rows: board.rows });

  return `-- Crucigrama del ${date} (generado con npm run crossword:generate)
do $$
declare
  v_crossword_id uuid;
begin
  if exists (select 1 from public.crosswords where challenge_date = date '${date}') then
    raise exception 'Ya existe un crucigrama para ${date}';
  end if;

  insert into public.crossword_words (word, clue, biblical_reference, status)
  values
${wordValues}
  on conflict (word, clue) do nothing;

  insert into public.crosswords (challenge_date, grid_width, grid_height, grid_data, generation_status, status)
  values (date '${date}', ${board.width}, ${board.height}, ${quote(gridData)}::jsonb, 'generated', 'published')
  returning id into v_crossword_id;

  insert into public.crossword_entries
    (crossword_id, crossword_word_id, orientation, start_row, start_column, answer_length, clue_number)
  select v_crossword_id, w.id, v.orientation, v.start_row, v.start_column, v.answer_length, v.clue_number
  from (values
${entryValues}
  ) as v(word, clue, orientation, start_row, start_column, answer_length, clue_number)
  join public.crossword_words w on w.word = v.word and w.clue = v.clue;

  if (select count(*) from public.crossword_entries where crossword_id = v_crossword_id) <> ${board.entries.length} then
    raise exception 'No se insertaron todas las entradas del crucigrama';
  end if;
end $$;
`;
}

function main(): void {
  const args = process.argv.slice(2);
  const file = args.find((arg) => !arg.startsWith("--"));
  const seedArg = args.find((arg) => arg.startsWith("--semilla="));
  const seed = seedArg ? Number(seedArg.split("=")[1]) : undefined;

  if (!file) {
    fail([
      "Uso: npm run crossword:generate -- ruta/al/archivo.json [--semilla=N]",
      'El JSON lleva { "fecha": "AAAA-MM-DD", "palabras": [{ "palabra", "adivinanza", "referencia" }] }',
    ]);
  }
  if (seed !== undefined && !Number.isInteger(seed))
    fail(["La semilla debe ser un número entero."]);

  let json: unknown;
  try {
    json = JSON.parse(readFileSync(resolve(file), "utf8").replace(/^\uFEFF/, ""));
  } catch (error) {
    fail([`No se pudo leer el archivo: ${error instanceof Error ? error.message : String(error)}`]);
  }

  const parsed = inputSchema.safeParse(json);
  if (!parsed.success) {
    fail(
      parsed.error.issues.map(
        (issue) => `- ${issue.path.join(".") || "archivo"}: ${issue.message}`,
      ),
    );
  }
  const { fecha, palabras } = parsed.data;

  const check = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(check.getTime()) || check.toISOString().slice(0, 10) !== fecha) {
    fail([`La fecha ${fecha} no existe.`]);
  }

  const rows: WordRow[] = palabras.map((p) => ({
    word: normalizeWord(p.palabra),
    clue: p.adivinanza,
    reference: p.referencia,
  }));
  palabras.forEach((p, index) => {
    if (p.palabra.trim() !== rows[index].word) {
      console.log(`Normalizada: ${p.palabra.trim()} -> ${rows[index].word}`);
    }
  });

  const result = generateCrossword(
    rows.map((r) => r.word),
    seed === undefined ? {} : { seed },
  );
  if (!result.ok) {
    fail([
      "No se pudo generar el crucigrama:",
      ...result.problems.map((problem) => `- ${problem}`),
      ...(result.problematicWords.length > 0
        ? [`Palabras a revisar: ${result.problematicWords.join(", ")}`]
        : []),
    ]);
  }

  const board = result.board;
  const boardProblems = validateBoard(board);
  if (boardProblems.length > 0) {
    fail(["El tablero generado no pasó la validación:", ...boardProblems.map((p) => `- ${p}`)]);
  }

  console.log(
    `\nTablero ${board.width}x${board.height}, ${board.intersections} intersecciones (${result.attempts} intentos)\n`,
  );
  console.log(renderBoardText(board));
  console.log("");
  for (const entry of board.entries) {
    const source = rows[entry.wordIndex];
    const label = entry.orientation === "across" ? "H" : "V";
    console.log(
      `${label}${entry.number}. ${entry.word} (${entry.length}) - ${source.clue} (${source.reference})`,
    );
  }

  const output = resolve("supabase", "seed", "generated", `crucigrama-${fecha}.sql`);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, buildSql(fecha, board, rows), "utf8");
  console.log(`\nSQL guardado en supabase/seed/generated/crucigrama-${fecha}.sql`);
}

main();
