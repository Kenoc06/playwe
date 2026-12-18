import type { CharacterSheet } from "@/schemas/character";

export function CharacterSheetView({ sheet }: { sheet: CharacterSheet }) {
  return (
    <article className="flex flex-col gap-3">
      <div>
        <h3 className="font-display text-2xl font-extrabold">{sheet.name}</h3>
        {sheet.nameInfo ? <p className="text-mute text-sm">{sheet.nameInfo}</p> : null}
      </div>
      <p className="leading-snug">{sheet.description}</p>
      <dl className="flex flex-col gap-2">
        {sheet.tags.map((tag) => (
          <div key={tag.slug} className="border-line bg-surface-2 rounded-xl border-2 px-3 py-2">
            <dt className="text-mute text-xs font-bold">{tag.name}</dt>
            <dd className="text-sm font-bold">{tag.values.join(", ")}</dd>
          </div>
        ))}
      </dl>
      {sheet.references.length > 0 ? (
        <p className="text-sm">
          <span className="font-bold">Referencias: </span>
          {sheet.references.join(", ")}
        </p>
      ) : null}
    </article>
  );
}
