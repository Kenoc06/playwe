import Link from "next/link";
import { notFound } from "next/navigation";
import { CrosswordBuilder } from "@/components/admin/CrosswordBuilder";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { getChallengeDate } from "@/lib/date/panama";
import { crosswordLockedReason } from "@/modules/admin/crosswords";
import { wordIdSchema } from "@/schemas/admin-word";
import {
  getAdminCrossword,
  listBankWords,
  previewCrossword,
} from "@/services/admin-crossword-service";

export const metadata = { title: "Editar tablero" };

export default async function EditCrosswordBoardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdmin();
  const { id } = await params;
  if (!wordIdSchema.safeParse(id).success) notFound();

  const crossword = await getAdminCrossword(session.email, id);
  if (!crossword) notFound();

  const locked = crosswordLockedReason(crossword.assignedDate, getChallengeDate());
  const bank = await listBankWords(session.email);

  const wordIds = crossword.entries.map((e) => e.wordId);
  const initialPreview = await previewCrossword(session.email, {
    wordIds,
    seed: 1,
    placements: crossword.entries.map((e, index) => ({
      wordIndex: index,
      orientation: e.orientation,
      row: e.row,
      column: e.column,
    })),
  });

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div>
        <Link href={adminHref(`/crucigramas/${id}`)} className="text-sm font-bold underline">
          ← Crucigrama
        </Link>
        <h1 className="font-display mt-2 text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          Editar tablero
        </h1>
      </div>
      {locked ? (
        <p className="text-mute">{locked}</p>
      ) : bank.ok ? (
        <>
          <p className="text-mute text-sm">
            Al guardar, el crucigrama vuelve a Borrador y habrá que marcarlo como Revisado otra vez.
          </p>
          <CrosswordBuilder
            bank={bank.data.filter((w) => w.status !== "draft")}
            crosswordId={id}
            initialWordIds={wordIds}
            initialPreview={initialPreview}
          />
        </>
      ) : (
        <p role="alert" className="text-miss font-bold">
          {bank.error}
        </p>
      )}
    </div>
  );
}
