import { mkdirSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const rehearsal = process.argv.includes("--ensayo");
const supabase = createClient(url, key, { auth: { persistSession: false } });

// En el orden en que se pueden restaurar (primero lo que otros necesitan).
const TABLES = [
  "character_tag_options",
  "words",
  "daily_words",
  "characters",
  "character_aliases",
  "character_tag_values",
  "daily_characters",
  "crossword_words",
  "crosswords",
  "crossword_entries",
  "admin_audit_log",
];

async function readAll(table) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order("id")
      .range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

function insertSql(table, rows) {
  if (rows.length === 0) return `-- ${table}: sin filas`;
  const override = table === "admin_audit_log" ? " overriding system value" : "";
  return `insert into public.${table}${override}
select * from jsonb_populate_recordset(null::public.${table}, $playwe$${JSON.stringify(rows)}$playwe$::jsonb);`;
}

const inserts = [];
for (const table of TABLES) {
  const rows = await readAll(table);
  console.log(`${table}: ${rows.length}`);
  inserts.push(insertSql(table, rows));
}

const sql = [
  `-- Respaldo de Playwe (${new Date().toISOString()})`,
  "-- Restaurar solo en una base vacía con todas las migraciones aplicadas. Ver docs/backups.md",
  "begin;",
  rehearsal
    ? `-- ENSAYO: vacía las tablas y al final deshace todo\ntruncate ${TABLES.map((t) => `public.${t}`).join(", ")};`
    : "",
  `do $$ begin
  if exists (select 1 from public.words) or exists (select 1 from public.characters)
     or exists (select 1 from public.crosswords) then
    raise exception 'La base ya tiene contenido: no se restaura.';
  end if;
end $$;`,
  ...TABLES.map((t) => `alter table public.${t} disable trigger user;`),
  // Las migraciones ya traen listas; se reemplazan por las del respaldo.
  "delete from public.character_tag_options;",
  ...inserts,
  `select setval(
  pg_get_serial_sequence('public.admin_audit_log', 'id'),
  greatest(
    (select coalesce(max(id), 1) from public.admin_audit_log),
    nextval(pg_get_serial_sequence('public.admin_audit_log', 'id'))
  )
);`,
  ...TABLES.map((t) => `alter table public.${t} enable trigger user;`),
  `select (select count(*) from public.words) as palabras,
  (select count(*) from public.characters) as personajes,
  (select count(*) from public.crosswords) as crucigramas;`,
  rehearsal ? "rollback;" : "commit;",
].join("\n\n");

mkdirSync("backups", { recursive: true });
const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
const file = `backups/playwe-${rehearsal ? "ensayo-" : ""}${stamp}.sql`;
writeFileSync(file, sql, "utf8");
console.log(`Guardado en ${file}`);
