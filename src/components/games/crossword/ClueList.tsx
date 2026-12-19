import type { PuzzleEntry } from "@/schemas/crossword";

interface ClueListProps {
  entries: PuzzleEntry[];
  activeEntryId: string | null;
  completedIds: ReadonlySet<string>;
  onSelectEntry: (entryId: string) => void;
}

const GROUPS = [
  { title: "Horizontales", orientation: "across" },
  { title: "Verticales", orientation: "down" },
] as const;

export function ClueList({ entries, activeEntryId, completedIds, onSelectEntry }: ClueListProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {GROUPS.map((group) => (
        <section key={group.orientation}>
          <h2 className="text-mute mb-2 text-sm font-bold tracking-wide uppercase">
            {group.title}
          </h2>
          <ol className="grid gap-1">
            {entries
              .filter((entry) => entry.orientation === group.orientation)
              .map((entry) => {
                const done = completedIds.has(entry.id);
                const active = entry.id === activeEntryId;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => onSelectEntry(entry.id)}
                      aria-current={active ? "true" : undefined}
                      className={`flex w-full gap-2 border-2 px-3 py-2 text-left ${
                        active ? "border-c1 bg-surface-2" : "border-transparent"
                      } ${done ? "text-mute" : "text-ink"}`}
                    >
                      <span className="text-c1 min-w-6 font-bold">{entry.number}</span>
                      <span>
                        <span className={done ? "line-through" : undefined}>{entry.clue}</span>
                        <span className="text-mute block text-xs">{entry.reference}</span>
                        {done && <span className="sr-only">Completada</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </div>
  );
}
