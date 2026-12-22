import { notFound } from "next/navigation";
import { AssignWordForm } from "@/components/admin/AssignWordForm";
import { ConfirmActionForm } from "@/components/admin/ConfirmActionForm";
import { Flash } from "@/components/admin/Flash";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { WordForm } from "@/components/admin/WordForm";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { getChallengeDate } from "@/lib/date/panama";
import {
  assignBlockReason,
  deleteBlockReason,
  unassignBlockReason,
  wordTextLockReason,
} from "@/modules/admin/words";
import { wordIdSchema } from "@/schemas/admin-word";
import { getAdminWord, getNextFreeWordDate } from "@/services/admin-word-service";
import {
  assignWordAction,
  deleteWordAction,
  unassignWordAction,
  updateWordAction,
} from "../actions";

export const metadata = { title: "Editar palabra" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditWordPage({ params, searchParams }: Props) {
  const session = await requireAdmin();
  const { id } = await params;
  const { ok } = await searchParams;

  if (!wordIdSchema.safeParse(id).success) notFound();
  const word = await getAdminWord(session.email, id);
  if (!word) notFound();

  const flash = Array.isArray(ok) ? ok[0] : ok;

  const today = getChallengeDate();
  const assignBlocked = word.assignedDate
    ? null
    : assignBlockReason({
        status: word.storedStatus,
        isActive: word.isActive,
        assignedDate: null,
        targetDate: today,
        takenBy: null,
        today,
      });
  const suggestedDate =
    !word.assignedDate && !assignBlocked ? await getNextFreeWordDate(session.email) : today;
  const unassignBlocked = unassignBlockReason(word.assignedDate, today);
  const deleteBlocked = deleteBlockReason(word.assignedDate, today);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-wider md:text-5xl">
          {word.word}
        </h1>
        <StatusBadge status={word.status} />
      </div>

      <Flash code={flash} />

      <p className="text-mute text-sm">
        {word.assignedDate ? `Fecha asignada: ${word.assignedDate}` : "Sin fecha asignada"}
      </p>

      <WordForm
        action={updateWordAction}
        wordId={word.id}
        initial={{
          word: word.word,
          hint: word.hint,
          meaning: word.meaning ?? "",
          category: word.category ?? "",
          status: word.storedStatus,
          is_active: word.isActive ? "on" : "",
        }}
        submitLabel="Guardar cambios"
        cancelHref={adminHref("/palabras")}
        textLockedReason={wordTextLockReason(word.assignedDate, today)}
      />
      <section className={`${adminCardClass} flex flex-col gap-4`}>
        <h2 className="font-display text-xl font-extrabold">Programación</h2>
        {word.assignedDate ? (
          <>
            <p>
              Fecha asignada: <strong>{word.assignedDate}</strong>
            </p>
            {unassignBlocked ? (
              <p className="text-mute text-sm">{unassignBlocked}</p>
            ) : (
              <ConfirmActionForm
                action={unassignWordAction}
                wordId={word.id}
                label="Quitar fecha"
                pendingLabel="Quitando…"
                confirmMessage={`¿Quitar la fecha ${word.assignedDate} de esta palabra?`}
              />
            )}
          </>
        ) : assignBlocked ? (
          <p className="text-mute text-sm">{assignBlocked}</p>
        ) : (
          <AssignWordForm
            action={assignWordAction}
            wordId={word.id}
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
            action={deleteWordAction}
            wordId={word.id}
            label="Eliminar palabra"
            pendingLabel="Eliminando…"
            confirmMessage={`¿Eliminar la palabra ${word.word}? No se puede deshacer.`}
            danger
          />
        )}
      </section>
    </div>
  );
}
