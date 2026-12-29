import type { CharacterGuessResult, TagStatus } from "@/schemas/character";
import { cn } from "@/utils/cn";

const STATUS_CLASS: Record<TagStatus, string> = {
  green: "bg-correct text-on-accent",
  yellow: "bg-present text-on-accent",
  red: "bg-miss text-on-accent",
};

// Además del color, cada estado lleva un símbolo y un texto para lectores de pantalla.
const STATUS_SYMBOL: Record<TagStatus, string> = { green: "=", yellow: "≈", red: "✕" };
const STATUS_LABEL: Record<TagStatus, string> = {
  green: "coincide por completo",
  yellow: "coincide en parte",
  red: "no coincide",
};

export function GuessRow({
  result,
  number,
  animate = false,
}: {
  result: CharacterGuessResult;
  number: number;
  animate?: boolean;
}) {
  return (
    <li className="border-line bg-surface shadow-hard rounded-2xl border-2 p-3">
      <p className="font-display mb-2 text-lg font-extrabold">
        <span className="text-mute">#{number}</span> {result.name}
      </p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {result.tags.map((tag, index) => (
          <li
            key={tag.slug}
            className={cn(
              "border-line relative rounded-xl border-2 px-2.5 py-2",
              STATUS_CLASS[tag.status],
              animate && "card-drop",
            )}
            style={animate ? { animationDelay: `${index * 150}ms` } : undefined}
          >
            <p className="pr-5 text-[11px] font-bold tracking-wide uppercase opacity-80">
              {tag.name}
            </p>
            <p className="text-sm font-bold wrap-break-word">{tag.values.join(", ")}</p>
            <span aria-hidden="true" className="absolute top-1.5 right-2 text-xs font-extrabold">
              {STATUS_SYMBOL[tag.status]}
            </span>
            <span className="sr-only">{STATUS_LABEL[tag.status]}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}
