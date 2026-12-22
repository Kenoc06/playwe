import Link from "next/link";
import { CharacterForm, EMPTY_CHARACTER_VALUES } from "@/components/admin/CharacterForm";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { getTags } from "@/services/admin-character-service";
import { createCharacterAction } from "../actions";

export const metadata = { title: "Nuevo personaje" };

export default async function NewCharacterPage() {
  const session = await requireAdmin();
  const tags = await getTags(session.email);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        Nuevo personaje
      </h1>
      {tags.ok ? (
        <div className={adminCardClass}>
          <CharacterForm
            action={createCharacterAction}
            initial={EMPTY_CHARACTER_VALUES}
            options={Object.fromEntries(
              tags.data.map((t) => [t.slug, t.options.map((o) => o.value)]),
            )}
            submitLabel="Crear personaje"
            cancelHref={adminHref("/personajes")}
          />
        </div>
      ) : (
        <p role="alert" className="text-miss font-bold">
          {tags.error}
        </p>
      )}
      <p className="text-mute text-sm">
        Los valores salen de las listas cerradas. Si te falta uno, agrégalo primero en{" "}
        <Link href={adminHref("/personajes/listas")} className="font-bold underline">
          Listas cerradas
        </Link>
        .
      </p>
    </div>
  );
}
