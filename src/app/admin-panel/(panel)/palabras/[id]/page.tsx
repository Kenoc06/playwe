import { notFound } from "next/navigation";
import { Flash } from "@/components/admin/Flash";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { WordForm } from "@/components/admin/WordForm";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { getChallengeDate } from "@/lib/date/panama";
import { wordTextLockReason } from "@/modules/admin/words";
import { wordIdSchema } from "@/schemas/admin-word";
import { getAdminWord } from "@/services/admin-word-service";
import { updateWordAction } from "../actions";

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
        textLockedReason={wordTextLockReason(word.assignedDate, getChallengeDate())}
      />
    </div>
  );
}