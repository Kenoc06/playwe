import { CHARACTER_STATUS_LABELS, type CharacterStatus } from "@/modules/admin/characters";

const STYLES: Record<CharacterStatus, string> = {
  draft: "bg-surface text-mute",
  reviewed: "bg-c3 text-on-accent",
  published: "bg-correct text-on-accent",
};

export function CharacterStatusBadge({ status }: { status: CharacterStatus }) {
  return (
    <span
      className={`border-line inline-block rounded-full border-2 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${STYLES[status]}`}
    >
      {CHARACTER_STATUS_LABELS[status]}
    </span>
  );
}
