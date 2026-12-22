import { BankWordForm } from "@/components/admin/BankWordForm";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { createBankWordAction } from "../../actions";

export const metadata = { title: "Nueva palabra del banco" };

export default function NewBankWordPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        Nueva palabra
      </h1>
      <div className={adminCardClass}>
        <BankWordForm
          action={createBankWordAction}
          initial={{ word: "", clue: "", reference: "", status: "draft" }}
          submitLabel="Crear palabra"
          cancelHref={adminHref("/crucigramas/palabras")}
        />
      </div>
    </div>
  );
}
