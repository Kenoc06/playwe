import { WORD_STATUS_LABELS, type WordStatus } from "@/modules/admin/words";

const STYLES: Record<WordStatus, string> = {
  draft: "bg-surface text-mute",
  reviewed: "bg-c3 text-on-accent",
  scheduled: "bg-present text-on-accent",
  published: "bg-correct text-on-accent",
};

export function StatusBadge({ status }: { status: WordStatus }) {
  return (
    <span
      className={`border-line inline-block rounded-full border-2 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${STYLES[status]}`}
    >
      {WORD_STATUS_LABELS[status]}
    </span>
  );
}
