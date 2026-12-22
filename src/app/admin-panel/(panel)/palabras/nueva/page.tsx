import { EMPTY_WORD_VALUES, WordForm } from "@/components/admin/WordForm";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { createWordAction } from "../actions";

export const metadata = { title: "Nueva palabra" };

export default async function NewWordPage() {
  await requireAdmin();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        Nueva palabra
      </h1>
      <WordForm
        action={createWordAction}
        initial={EMPTY_WORD_VALUES}
        submitLabel="Crear palabra"
        cancelHref={adminHref("/palabras")}
      />
    </div>
  );
}
