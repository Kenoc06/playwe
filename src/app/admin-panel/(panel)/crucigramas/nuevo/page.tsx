import Link from "next/link";
import { CrosswordBuilder } from "@/components/admin/CrosswordBuilder";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { listBankWords } from "@/services/admin-crossword-service";

export const metadata = { title: "Nuevo crucigrama" };

export default async function NewCrosswordPage() {
  const session = await requireAdmin();
  const bank = await listBankWords(session.email);

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div>
        <Link href={adminHref("/crucigramas")} className="text-sm font-bold underline">
          ← Crucigramas
        </Link>
        <h1 className="font-display mt-2 text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          Nuevo crucigrama
        </h1>
      </div>
      {bank.ok ? (
        <CrosswordBuilder bank={bank.data.filter((w) => w.status !== "draft")} />
      ) : (
        <p role="alert" className="text-miss font-bold">
          {bank.error}
        </p>
      )}
      <p className="text-mute text-sm">
        Solo aparecen las palabras revisadas. Si te falta una, agrégala en el{" "}
        <Link href={adminHref("/crucigramas/palabras")} className="font-bold underline">
          banco de palabras
        </Link>
        .
      </p>
    </div>
  );
}
