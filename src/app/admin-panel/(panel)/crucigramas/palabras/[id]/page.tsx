import { notFound } from "next/navigation";
import { BankWordForm } from "@/components/admin/BankWordForm";
import { ConfirmActionForm } from "@/components/admin/ConfirmActionForm";
import { Flash } from "@/components/admin/Flash";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { bankWordDeleteBlockReason, bankWordTextLockReason } from "@/modules/admin/crosswords";
import { wordIdSchema } from "@/schemas/admin-word";
import { getBankWord } from "@/services/admin-crossword-service";
import { deleteBankWordAction, updateBankWordAction } from "../../actions";

export const metadata = { title: "Editar palabra del banco" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditBankWordPage({ params, searchParams }: Props) {
  const session = await requireAdmin();
  const { id } = await params;
  const { ok } = await searchParams;
  if (!wordIdSchema.safeParse(id).success) notFound();

  const word = await getBankWord(session.email, id);
  if (!word) notFound();

  const deleteBlocked = bankWordDeleteBlockReason(word.usedBy);
  const flash = Array.isArray(ok) ? ok[0] : ok;

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-wider md:text-5xl">
        {word.word}
      </h1>

      <Flash code={flash} />

      <p className="text-mute text-sm">
        {word.usedBy === 0
          ? "No se usa en ningún crucigrama."
          : `Se usa en ${word.usedBy} ${word.usedBy === 1 ? "crucigrama" : "crucigramas"}.`}
      </p>

      <section className={adminCardClass} aria-label="Datos de la palabra">
        <BankWordForm
          action={updateBankWordAction}
          bankWordId={word.id}
          initial={{
            word: word.word,
            clue: word.clue,
            reference: word.reference,
            status: word.status,
          }}
          submitLabel="Guardar cambios"
          cancelHref={adminHref("/crucigramas/palabras")}
          wordLockedReason={bankWordTextLockReason(word.usedBy)}
        />
      </section>

      <section className={`${adminCardClass} flex flex-col gap-4`}>
        <h2 className="font-display text-xl font-extrabold">Eliminar</h2>
        {deleteBlocked ? (
          <p className="text-mute text-sm">{deleteBlocked}</p>
        ) : (
          <ConfirmActionForm
            action={deleteBankWordAction}
            wordId={word.id}
            label="Eliminar palabra"
            pendingLabel="Eliminando…"
            confirmMessage={`¿Eliminar ${word.word} del banco? No se puede deshacer.`}
            danger
          />
        )}
      </section>
    </div>
  );
}
