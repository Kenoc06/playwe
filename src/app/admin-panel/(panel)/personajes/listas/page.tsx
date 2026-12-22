import Link from "next/link";
import { Flash } from "@/components/admin/Flash";
import { OptionAddForm, OptionDeleteForm, OptionEditForm } from "@/components/admin/OptionForms";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { FIXED_TAG_SLUGS, TAG_SLUGS, optionDeleteBlockReason } from "@/modules/admin/characters";
import { getTags } from "@/services/admin-character-service";
import { addOptionAction, deleteOptionAction, updateOptionAction } from "../actions";

export const metadata = { title: "Listas cerradas" };

export default async function TagListsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin();
  const { ok } = await searchParams;
  const tags = await getTags(session.email);
  const flash = Array.isArray(ok) ? ok[0] : ok;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <Link href={adminHref("/personajes")} className="text-sm font-bold underline">
          ← Personajes
        </Link>
        <h1 className="font-display mt-2 text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          Listas cerradas
        </h1>
        <p className="text-mute mt-2">
          Los valores que se pueden elegir al crear un personaje. Si cambias el texto de un valor,
          todos los personajes que lo usan se actualizan. Un valor en uso no se puede eliminar.
        </p>
      </div>

      <Flash code={flash} />

      {!tags.ok ? (
        <p role="alert" className="text-miss font-bold">
          {tags.error}
        </p>
      ) : (
        tags.data.map((tag) => {
          const fixed = FIXED_TAG_SLUGS.includes(tag.slug);
          const showFeminine = tag.slug === TAG_SLUGS.jobs || tag.slug === TAG_SLUGS.peoples;
          return (
            <details key={tag.id} id={tag.slug} className={adminCardClass}>
              <summary className="font-display cursor-pointer text-xl font-extrabold">
                {tag.name}{" "}
                <span className="text-mute text-sm font-normal">
                  ({tag.options.length} valores)
                </span>
              </summary>
              <div className="mt-4 flex flex-col gap-3">
                {fixed ? (
                  <p className="text-mute text-sm">
                    Lista fija: el juego depende de estos dos valores y no se pueden cambiar desde
                    el panel.
                  </p>
                ) : (
                  <OptionAddForm
                    action={addOptionAction.bind(null, tag.slug)}
                    showFeminine={showFeminine}
                  />
                )}
                <ul className="flex flex-col gap-2">
                  {tag.options.map((option) => (
                    <li
                      key={option.id}
                      className="border-line flex flex-wrap items-start gap-3 border-t-2 pt-2"
                    >
                      <div className="min-w-0 flex-1">
                        <OptionEditForm
                          action={updateOptionAction.bind(null, option.id, tag.slug)}
                          value={option.value}
                          feminineValue={option.feminineValue}
                          showFeminine={showFeminine}
                          locked={fixed}
                        />
                        <p className="text-mute mt-1 text-xs">
                          {option.usedBy === 0
                            ? "Sin uso"
                            : `Lo usan ${option.usedBy} ${option.usedBy === 1 ? "personaje" : "personajes"}`}
                        </p>
                      </div>
                      {fixed || optionDeleteBlockReason(option.usedBy) ? null : (
                        <OptionDeleteForm
                          action={deleteOptionAction.bind(null, option.id, tag.slug)}
                          value={option.value}
                        />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          );
        })
      )}
    </div>
  );
}
