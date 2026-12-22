import Link from "next/link";
import { notFound } from "next/navigation";
import { AssignWordForm } from "@/components/admin/AssignWordForm";
import { BoardPreview } from "@/components/admin/BoardPreview";
import { ConfirmActionForm } from "@/components/admin/ConfirmActionForm";
import { CrosswordStatusBadge } from "@/components/admin/CrosswordStatusBadge";
import { Flash } from "@/components/admin/Flash";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { formatChallengeDateLabel } from "@/lib/date/format";
import { getChallengeDate } from "@/lib/date/panama";
import { crosswordLockedReason, crosswordUnassignBlockReason } from "@/modules/admin/crosswords";
import { wordIdSchema } from "@/schemas/admin-word";
import { getAdminCrossword, getNextFreeCrosswordDate } from "@/services/admin-crossword-service";
import {
  assignCrosswordAction,
  deleteCrosswordAction,
  markCrosswordDraftAction,
  markCrosswordReviewedAction,
  unassignCrosswordAction,
} from "../actions";

export const metadata = { title: "Crucigrama" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CrosswordDetailPage({ params, searchParams }: Props) {
  const session = await requireAdmin();
  const { id } = await params;
  const { ok } = await searchParams;
  if (!wordIdSchema.safeParse(id).success) notFound();

  const crossword = await getAdminCrossword(session.email, id);
  if (!crossword) notFound();

  const today = getChallengeDate();
  const assigned = crossword.assignedDate;
  const flash = Array.isArray(ok) ? ok[0] : ok;
  const locked = crosswordLockedReason(assigned, today);
  const unassignBlocked = crosswordUnassignBlockReason(assigned, today);
  const suggestedDate =
    !assigned && crossword.storedStatus !== "draft"
      ? await getNextFreeCrosswordDate(session.email)
      : today;
  const across = crossword.entries.filter((e) => e.orientation === "across");
  const down = crossword.entries.filter((e) => e.orientation === "down");

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <Link href={adminHref("/crucigramas")} className="text-sm font-bold underline">
          ← Crucigramas
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
            {assigned ? formatChallengeDateLabel(assigned) : "Crucigrama sin fecha"}
          </h1>
          <CrosswordStatusBadge status={crossword.status} />
        </div>
      </div>

      <Flash code={flash} />

      <section className={`${adminCardClass} flex flex-col gap-4`} aria-labelledby="tablero">
        <h2 id="tablero" className="font-display text-xl font-extrabold">
          Tablero {crossword.width}×{crossword.height}
        </h2>
        {locked ? (
          <p className="text-mute text-sm">{locked}</p>
        ) : (
          <Link
            href={adminHref(`/crucigramas/${id}/editar`)}
            className="text-sm font-bold underline"
          >
            Editar tablero
          </Link>
        )}
        <BoardPreview
          board={{
            width: crossword.width,
            height: crossword.height,
            rows: crossword.rows,
            entries: crossword.entries,
          }}
        />
        {(
          [
            ["Horizontales", across],
            ["Verticales", down],
          ] as const
        ).map(([title, list]) => (
          <div key={title}>
            <h3 className="font-bold">{title}</h3>
            <ul className="text-sm">
              {list.map((e) => (
                <li key={e.id} className="py-0.5">
                  <strong>{e.number}.</strong> {e.word} ({e.length}) — {e.clue} ({e.reference})
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className={`${adminCardClass} flex flex-col gap-4`} aria-labelledby="estado">
        <h2 id="estado" className="font-display text-xl font-extrabold">
          Estado
        </h2>
        {locked ? (
          <p className="text-mute text-sm">{locked}</p>
        ) : crossword.storedStatus === "draft" ? (
          <>
            <p className="text-mute text-sm">
              Revísalo y márcalo como Revisado para poder programarlo.
            </p>
            <ConfirmActionForm
              action={markCrosswordReviewedAction}
              wordId={crossword.id}
              label="Marcar como revisado"
              pendingLabel="Guardando…"
              confirmMessage="¿Marcar este crucigrama como revisado?"
            />
          </>
        ) : (
          <ConfirmActionForm
            action={markCrosswordDraftAction}
            wordId={crossword.id}
            label="Volver a borrador"
            pendingLabel="Guardando…"
            confirmMessage="¿Volver este crucigrama a borrador?"
          />
        )}
      </section>

      <section className={`${adminCardClass} flex flex-col gap-4`} aria-labelledby="programacion">
        <h2 id="programacion" className="font-display text-xl font-extrabold">
          Programación
        </h2>
        {assigned ? (
          <>
            <p>
              {assigned > today ? "Programado para" : "Publicado el"}{" "}
              <strong>{formatChallengeDateLabel(assigned)}</strong> ({assigned}).
            </p>
            {unassignBlocked ? (
              <p className="text-mute text-sm">{unassignBlocked}</p>
            ) : (
              <ConfirmActionForm
                action={unassignCrosswordAction}
                wordId={crossword.id}
                label="Quitar fecha"
                pendingLabel="Quitando…"
                confirmMessage={`¿Quitar este crucigrama del ${assigned}? Esa fecha quedará sin crucigrama.`}
              />
            )}
          </>
        ) : crossword.storedStatus === "draft" ? (
          <p className="text-mute text-sm">Márcalo como Revisado para poder programarlo.</p>
        ) : (
          <AssignWordForm
            action={assignCrosswordAction}
            wordId={crossword.id}
            today={today}
            suggestedDate={suggestedDate}
          />
        )}
      </section>

      <section className={`${adminCardClass} flex flex-col gap-4`} aria-labelledby="riesgo">
        <h2 id="riesgo" className="font-display text-xl font-extrabold">
          Eliminar
        </h2>
        {locked ? (
          <p className="text-mute text-sm">{locked}</p>
        ) : (
          <ConfirmActionForm
            action={deleteCrosswordAction}
            wordId={crossword.id}
            label="Eliminar crucigrama"
            pendingLabel="Eliminando…"
            confirmMessage="¿Eliminar este crucigrama? Las palabras del banco se conservan. No se puede deshacer."
            danger
          />
        )}
      </section>
    </div>
  );
}
