import { notFound } from "next/navigation";
import { AssignWordForm } from "@/components/admin/AssignWordForm";
import { CharacterForm } from "@/components/admin/CharacterForm";
import { CharacterStatusBadge } from "@/components/admin/CharacterStatusBadge";
import { ConfirmActionForm } from "@/components/admin/ConfirmActionForm";
import { Flash } from "@/components/admin/Flash";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { getChallengeDate } from "@/lib/date/panama";
import {
  TAG_SLUGS,
  characterAssignBlockReason,
  characterDeleteBlockReason,
  characterUnassignBlockReason,
} from "@/modules/admin/characters";
import { wordIdSchema } from "@/schemas/admin-word";
import {
  getAdminCharacter,
  getNextFreeCharacterDate,
  getTags,
} from "@/services/admin-character-service";
import {
  assignCharacterAction,
  deleteCharacterAction,
  unassignCharacterAction,
  updateCharacterAction,
} from "../actions";

export const metadata = { title: "Editar personaje" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditCharacterPage({ params, searchParams }: Props) {
  const session = await requireAdmin();
  const { id } = await params;
  const { ok } = await searchParams;
  if (!wordIdSchema.safeParse(id).success) notFound();

  const [character, tags] = await Promise.all([
    getAdminCharacter(session.email, id),
    getTags(session.email),
  ]);
  if (!character) notFound();
  if (!tags.ok) {
    return (
      <p role="alert" className="text-miss font-bold">
        {tags.error}
      </p>
    );
  }

  const v = character.values;
  const assigned = character.assignedDate;
  const flash = Array.isArray(ok) ? ok[0] : ok;

  const today = getChallengeDate();
  const assignBlocked = assigned
    ? null
    : characterAssignBlockReason({
        status: character.status,
        isActive: character.isActive,
        assignedDate: null,
        targetDate: today,
        takenBy: null,
        today,
      });
  const suggestedDate =
    !assigned && !assignBlocked ? await getNextFreeCharacterDate(session.email) : today;
  const unassignBlocked = characterUnassignBlockReason(assigned, today);
  const deleteBlocked = characterDeleteBlockReason(assigned, today);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          {character.name}
        </h1>
        <CharacterStatusBadge status={character.status} />
      </div>

      <Flash code={flash} />

      <p className="text-mute text-sm">
        {assigned ? `Fecha asignada: ${assigned}` : "Sin fecha asignada"}
      </p>

      <section className={adminCardClass} aria-labelledby="datos">
        <h2 id="datos" className="sr-only">
          Datos del personaje
        </h2>
        <CharacterForm
          action={updateCharacterAction}
          characterId={character.id}
          initial={{
            name: character.name,
            nameInfo: character.nameInfo ?? "",
            description: character.description,
            references: character.references.join("\n"),
            aliases: character.aliases.join("\n"),
            gender: v[TAG_SLUGS.gender]?.[0] ?? "",
            book: v[TAG_SLUGS.book]?.[0] ?? "",
            epoch: v[TAG_SLUGS.epoch]?.[0] ?? "",
            jobs: v[TAG_SLUGS.jobs] ?? [],
            peoples: v[TAG_SLUGS.peoples] ?? [],
            qualities: v[TAG_SLUGS.qualities] ?? [],
            relationType: v[TAG_SLUGS.relation]?.[0] ?? "",
            relationDetail: character.relationDetail ?? "",
            status: character.status,
            isActive: character.isActive,
          }}
          options={Object.fromEntries(
            tags.data.map((t) => [t.slug, t.options.map((o) => o.value)]),
          )}
          submitLabel="Guardar cambios"
          cancelHref={adminHref("/personajes")}
          visibilityLockedReason={
            assigned ? `Tiene fecha asignada (${assigned}): debe seguir publicado y activo.` : null
          }
        />
      </section>

      <section className={`${adminCardClass} flex flex-col gap-4`}>
        <h2 className="font-display text-xl font-extrabold">Programación</h2>
        {assigned ? (
          <>
            <p>
              Fecha asignada: <strong>{assigned}</strong>
            </p>
            {unassignBlocked ? (
              <p className="text-mute text-sm">{unassignBlocked}</p>
            ) : (
              <ConfirmActionForm
                action={unassignCharacterAction}
                wordId={character.id}
                label="Quitar fecha"
                pendingLabel="Quitando…"
                confirmMessage={`¿Quitar a ${character.name} del ${assigned}? Esa fecha quedará sin personaje.`}
              />
            )}
          </>
        ) : assignBlocked ? (
          <p className="text-mute text-sm">{assignBlocked}</p>
        ) : (
          <AssignWordForm
            action={assignCharacterAction}
            wordId={character.id}
            today={today}
            suggestedDate={suggestedDate}
          />
        )}
      </section>

      <section className={`${adminCardClass} flex flex-col gap-4`}>
        <h2 className="font-display text-xl font-extrabold">Eliminar</h2>
        {deleteBlocked ? (
          <p className="text-mute text-sm">{deleteBlocked}</p>
        ) : (
          <ConfirmActionForm
            action={deleteCharacterAction}
            wordId={character.id}
            label="Eliminar personaje"
            pendingLabel="Eliminando…"
            confirmMessage={`¿Eliminar a ${character.name}? No se puede deshacer.`}
            danger
          />
        )}
      </section>
    </div>
  );
}
