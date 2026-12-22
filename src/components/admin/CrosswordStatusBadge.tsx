import { CROSSWORD_STATUS_LABELS, type CrosswordStatus } from "@/modules/admin/crosswords";

const STYLES: Record<CrosswordStatus, string> = {
  draft: "bg-surface text-mute",
  reviewed: "bg-c3 text-on-accent",
  scheduled: "bg-present text-on-accent",
  published: "bg-correct text-on-accent",
};

export function CrosswordStatusBadge({ status }: { status: CrosswordStatus }) {
  return (
    <span
      className={`border-line inline-block rounded-full border-2 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${STYLES[status]}`}
    >
      {CROSSWORD_STATUS_LABELS[status]}
    </span>
  );
}
