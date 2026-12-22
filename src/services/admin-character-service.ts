import "server-only";
import { z } from "zod";
import { getChallengeDate } from "@/lib/date/panama";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  FIXED_TAG_SLUGS,
  TAG_SLUGS,
  buildTagPayload,
  characterAssignBlockReason,
  characterDeleteBlockReason,
  characterUnassignBlockReason,
  characterVisibilityBlockReason,
  normalizeCharacterStatus,
  optionDeleteBlockReason,
  vocabularyErrors,
  type CharacterStatus,
  type Vocabulary,
} from "@/modules/admin/characters";
import { fail, ok, type ServiceResult } from "@/modules/admin/result";
import { firstFreeDate, pickAssignedDate } from "@/modules/admin/words";
import type { CharacterFormInput } from "@/schemas/admin-character";

type Client = ReturnType<typeof createAdminClient>;

export type AdminOption = {
  id: string;
  value: string;
  feminineValue: string | null;
  usedBy: number;
};

export type AdminTag = {
  id: number;
  slug: string;
  name: string;
  options: AdminOption[];
};

export type AdminCharacter = {
  id: string;
  name: string;
  nameInfo: string | null;
  description: string;
  references: string[];
  aliases: string[];
  status: CharacterStatus;
  isActive: boolean;
  assignedDate: string | null;
  /** slug -> valores elegidos (la relación lleva su persona aparte). */
  values: Record<string, string[]>;
  relationDetail: string | null;
  updatedAt: string;
};

const characterRow = z.object({
  id: z.uuid(),
  primary_name: z.string(),
  name_info: z.string().nullable(),
  description: z.string(),
  scripture_references: z.array(z.string()),
  status: z.string(),
  is_active: z.boolean(),
  updated_at: z.string(),
  daily_characters: z.array(z.object({ challenge_date: z.string() })),
  character_aliases: z.array(z.object({ alias: z.string(), display_order: z.number() })),
  character_tag_values: z.array(
    z.object({ tag_id: z.number(), value: z.string(), detail: z.string().nullable() }),
  ),
});

const tagRow = z.object({ id: z.number(), slug: z.string(), name: z.string() });
const optionRow = z.object({
  id: z.uuid(),
  tag_id: z.number(),
  value: z.string(),
  feminine_value: z.string().nullable(),
  display_order: z.number(),
});

const SELECT =
  "id, primary_name, name_info, description, scripture_references, status, is_active, updated_at, daily_characters(challenge_date), character_aliases(alias, display_order), character_tag_values(tag_id, value, detail)";

const NOT_FOUND = "El personaje ya no existe.";

const isUnique = (error: { code?: string } | null) => error?.code === "23505";

/** Lee todas las filas aunque pasen del límite de una respuesta (1000). */
async function fetchAllTagValues(
  supabase: Client,
): Promise<Array<{ tag_id: number; value: string }>> {
  const rows: Array<{ tag_id: number; value: string }> = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("character_tag_values")
      .select("tag_id, value")
      .range(from, from + 999);
    if (error) throw new Error("No se pudo leer el uso de las listas.");
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

async function loadTags(supabase: Client): Promise<AdminTag[]> {
  const [tags, options, used] = await Promise.all([
    supabase.from("character_tags").select("id, slug, name").order("display_order"),
    supabase
      .from("character_tag_options")
      .select("id, tag_id, value, feminine_value, display_order")
      .order("display_order"),
    fetchAllTagValues(supabase),
  ]);
  if (tags.error || options.error) throw new Error("No se pudieron cargar las listas.");

  const counts = new Map<string, number>();
  for (const row of used) {
    const key = `${row.tag_id}\u0000${row.value}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const parsedOptions = z.array(optionRow).parse(options.data ?? []);
  return z
    .array(tagRow)
    .parse(tags.data ?? [])
    .map((tag) => ({
      ...tag,
      options: parsedOptions
        .filter((o) => o.tag_id === tag.id)
        .map((o) => ({
          id: o.id,
          value: o.value,
          feminineValue: o.feminine_value,
          usedBy: counts.get(`${tag.id}\u0000${o.value}`) ?? 0,
        })),
    }));
}

export async function getTags(actor: string): Promise<ServiceResult<AdminTag[]>> {
  try {
    return ok(await loadTags(createAdminClient(actor)));
  } catch (error) {
    return fail(error instanceof Error ? error.message : "No se pudieron cargar las listas.");
  }
}

function toVocabulary(tags: AdminTag[]): Vocabulary {
  return Object.fromEntries(tags.map((tag) => [tag.slug, tag.options.map((o) => o.value)]));
}

function toAdminCharacter(row: z.output<typeof characterRow>, tags: AdminTag[]): AdminCharacter {
  const slugOf = new Map(tags.map((t) => [t.id, t.slug]));
  const values: Record<string, string[]> = {};
  let relationDetail: string | null = null;
  for (const v of row.character_tag_values) {
    const slug = slugOf.get(v.tag_id);
    if (!slug) continue;
    (values[slug] ??= []).push(v.value);
    if (slug === TAG_SLUGS.relation) relationDetail = v.detail;
  }
  return {
    id: row.id,
    name: row.primary_name,
    nameInfo: row.name_info,
    description: row.description,
    references: row.scripture_references,
    aliases: [...row.character_aliases]
      .sort((a, b) => a.display_order - b.display_order)
      .map((a) => a.alias),
    status: normalizeCharacterStatus(row.status),
    isActive: row.is_active,
    assignedDate: pickAssignedDate(row.daily_characters.map((d) => d.challenge_date)),
    values,
    relationDetail,
    updatedAt: row.updated_at,
  };
}

export async function listAdminCharacters(actor: string): Promise<ServiceResult<AdminCharacter[]>> {
  const supabase = createAdminClient(actor);
  try {
    const tags = await loadTags(supabase);
    const { data, error } = await supabase.from("characters").select(SELECT).order("primary_name");
    if (error) return fail("No se pudieron cargar los personajes.");
    const parsed = z.array(characterRow).safeParse(data ?? []);
    if (!parsed.success) return fail("Los personajes tienen un formato inesperado.");
    return ok(parsed.data.map((row) => toAdminCharacter(row, tags)));
  } catch {
    return fail("No se pudieron cargar los personajes.");
  }
}

async function fetchCharacter(supabase: Client, id: string): Promise<AdminCharacter | null> {
  try {
    const tags = await loadTags(supabase);
    const { data, error } = await supabase
      .from("characters")
      .select(SELECT)
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return null;
    const parsed = characterRow.safeParse(data);
    return parsed.success ? toAdminCharacter(parsed.data, tags) : null;
  } catch {
    return null;
  }
}

export async function getAdminCharacter(actor: string, id: string): Promise<AdminCharacter | null> {
  return fetchCharacter(createAdminClient(actor), id);
}

/** Primer día desde hoy (Panamá) sin personaje asignado. */
export async function getNextFreeCharacterDate(actor: string): Promise<string> {
  const supabase = createAdminClient(actor);
  const today = getChallengeDate();
  const { data } = await supabase
    .from("daily_characters")
    .select("challenge_date")
    .gte("challenge_date", today);
  return firstFreeDate(new Set((data ?? []).map((row) => row.challenge_date as string)), today);
}

const FIELD_LABELS: Record<string, string> = {
  gender: "Género",
  book: "Libro",
  epoch: "Época",
  jobs: "Ocupación",
  peoples: "Pueblo",
  qualities: "Cualidad",
  relation_type: "Relación",
};

/** Crea (id = null) o actualiza un personaje con sus nombres y etiquetas, todo en una transacción. */
export async function saveCharacter(
  actor: string,
  id: string | null,
  input: CharacterFormInput,
): Promise<ServiceResult<{ id: string }>> {
  const supabase = createAdminClient(actor);
  const today = getChallengeDate();

  let tags: AdminTag[];
  try {
    tags = await loadTags(supabase);
  } catch {
    return fail("No se pudieron cargar las listas.");
  }

  const errors = vocabularyErrors(
    {
      gender: input.gender,
      book: input.book,
      epoch: input.epoch,
      jobs: input.jobs,
      peoples: input.peoples,
      qualities: input.qualities,
      relationType: input.relationType,
      relationDetail: input.relationDetail,
    },
    toVocabulary(tags),
  );
  const firstError = Object.entries(errors)[0];
  if (firstError) return fail(`${FIELD_LABELS[firstError[0]] ?? firstError[0]}: ${firstError[1]}`);

  if (id) {
    const current = await fetchCharacter(supabase, id);
    if (!current) return fail(NOT_FOUND);
    const blocked = characterVisibilityBlockReason(
      { status: input.status, isActive: input.isActive },
      current.assignedDate,
      today,
    );
    if (blocked) return fail(blocked);
  }

  const { data, error } = await supabase.rpc("admin_save_character", {
    p_id: id,
    p_name: input.name,
    p_info: input.nameInfo,
    p_description: input.description,
    p_refs: input.references,
    p_status: input.status,
    p_active: input.isActive,
    p_aliases: input.aliases.map((a) => ({ alias: a.alias, search_key: a.searchKey })),
    p_tags: buildTagPayload({
      gender: input.gender,
      book: input.book,
      epoch: input.epoch,
      jobs: input.jobs,
      peoples: input.peoples,
      qualities: input.qualities,
      relationType: input.relationType,
      relationDetail: input.relationDetail,
    }),
  });

  if (isUnique(error)) return fail(`Ya existe un personaje con el nombre ${input.name}.`);
  if (error?.code === "P0002") return fail(NOT_FOUND);
  if (error?.code === "23503") return fail("Un valor elegido ya no existe en su lista.");
  if (error || typeof data !== "string") return fail("No se pudo guardar el personaje.");
  return ok({ id: data });
}

export async function deleteCharacter(actor: string, id: string): Promise<ServiceResult<null>> {
  const supabase = createAdminClient(actor);
  const current = await fetchCharacter(supabase, id);
  if (!current) return fail(NOT_FOUND);

  const blocked = characterDeleteBlockReason(current.assignedDate, getChallengeDate());
  if (blocked) return fail(blocked);

  const { error } = await supabase.from("characters").delete().eq("id", id);
  if (error?.code === "23503") return fail("El personaje está en uso y no se puede eliminar.");
  if (error) return fail("No se pudo eliminar el personaje.");
  return ok(null);
}

export async function assignCharacter(
  actor: string,
  id: string,
  date: string,
): Promise<ServiceResult<null>> {
  const supabase = createAdminClient(actor);
  const today = getChallengeDate();
  const current = await fetchCharacter(supabase, id);
  if (!current) return fail(NOT_FOUND);

  const { data: taken } = await supabase
    .from("daily_characters")
    .select("character_id")
    .eq("challenge_date", date)
    .maybeSingle();
  let takenBy: string | null = null;
  if (taken) {
    const { data: other } = await supabase
      .from("characters")
      .select("primary_name")
      .eq("id", taken.character_id)
      .maybeSingle();
    takenBy = (other?.primary_name as string | undefined) ?? "otro personaje";
  }

  const blocked = characterAssignBlockReason({
    status: current.status,
    isActive: current.isActive,
    assignedDate: current.assignedDate,
    targetDate: date,
    takenBy,
    today,
  });
  if (blocked) return fail(blocked);

  const { error } = await supabase
    .from("daily_characters")
    .insert({ character_id: id, challenge_date: date });
  if (isUnique(error)) return fail("Esa fecha acaba de ser ocupada por otro personaje.");
  if (error) return fail("No se pudo programar el personaje.");
  return ok(null);
}

export async function unassignCharacter(actor: string, id: string): Promise<ServiceResult<null>> {
  const supabase = createAdminClient(actor);
  const current = await fetchCharacter(supabase, id);
  if (!current) return fail(NOT_FOUND);

  const blocked = characterUnassignBlockReason(current.assignedDate, getChallengeDate());
  if (blocked) return fail(blocked);

  const { error } = await supabase
    .from("daily_characters")
    .delete()
    .eq("character_id", id)
    .eq("challenge_date", current.assignedDate!);
  if (error) return fail("No se pudo quitar la asignación.");
  return ok(null);
}

// ---- Listas cerradas (etiquetas) ----

async function findTag(supabase: Client, slug: string) {
  const { data } = await supabase
    .from("character_tags")
    .select("id, slug")
    .eq("slug", slug)
    .maybeSingle();
  return data as { id: number; slug: string } | null;
}

const FIXED_MESSAGE = "La lista de género es fija: el juego depende de sus dos valores.";

export async function addOption(
  actor: string,
  slug: string,
  value: string,
  feminineValue: string | null,
): Promise<ServiceResult<null>> {
  if (FIXED_TAG_SLUGS.includes(slug)) return fail(FIXED_MESSAGE);
  const supabase = createAdminClient(actor);
  const tag = await findTag(supabase, slug);
  if (!tag) return fail("La lista no existe.");

  const { data: last } = await supabase
    .from("character_tag_options")
    .select("display_order")
    .eq("tag_id", tag.id)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("character_tag_options").insert({
    tag_id: tag.id,
    value,
    feminine_value: feminineValue,
    display_order: ((last?.display_order as number | undefined) ?? 0) + 1,
  });
  if (isUnique(error)) return fail(`El valor ${value} ya existe en esta lista.`);
  if (error) return fail("No se pudo añadir el valor.");
  return ok(null);
}

export async function updateOption(
  actor: string,
  id: string,
  value: string,
  feminineValue: string | null,
): Promise<ServiceResult<null>> {
  const supabase = createAdminClient(actor);
  const { data: current } = await supabase
    .from("character_tag_options")
    .select("id, tag_id, character_tags(slug)")
    .eq("id", id)
    .maybeSingle();
  if (!current) return fail("El valor ya no existe.");
  const tagRef = current.character_tags as unknown as { slug: string } | { slug: string }[] | null;
  const slug = Array.isArray(tagRef) ? tagRef[0]?.slug : tagRef?.slug;
  if (slug && FIXED_TAG_SLUGS.includes(slug)) return fail(FIXED_MESSAGE);

  // Si cambia el texto, los personajes que lo usan se actualizan solos (la base lo propaga).
  const { error } = await supabase
    .from("character_tag_options")
    .update({ value, feminine_value: feminineValue })
    .eq("id", id);
  if (isUnique(error)) return fail(`El valor ${value} ya existe en esta lista.`);
  if (error) return fail("No se pudo guardar el valor.");
  return ok(null);
}

export async function deleteOption(actor: string, id: string): Promise<ServiceResult<null>> {
  const supabase = createAdminClient(actor);
  let tags: AdminTag[];
  try {
    tags = await loadTags(supabase);
  } catch {
    return fail("No se pudieron cargar las listas.");
  }
  const tag = tags.find((t) => t.options.some((o) => o.id === id));
  const option = tag?.options.find((o) => o.id === id);
  if (!tag || !option) return fail("El valor ya no existe.");
  if (FIXED_TAG_SLUGS.includes(tag.slug)) return fail(FIXED_MESSAGE);

  const blocked = optionDeleteBlockReason(option.usedBy);
  if (blocked) return fail(blocked);

  const { error } = await supabase.from("character_tag_options").delete().eq("id", id);
  if (error?.code === "23503") return fail("El valor está en uso y no se puede eliminar.");
  if (error) return fail("No se pudo eliminar el valor.");
  return ok(null);
}
