import { formatElapsed } from "@/lib/date/format";
import type { LeaderboardRow } from "@/schemas/leaderboard";

export function LeaderboardList({
  rows,
  showAttempts = true,
}: {
  rows: readonly LeaderboardRow[] | null;
  showAttempts?: boolean;
}) {
  if (rows === null) {
    return <p className="text-mute">No pudimos cargar la clasificación.</p>;
  }
  if (rows.length === 0) {
    return <p className="text-mute">Aún nadie ha publicado hoy. ¡Sé el primero!</p>;
  }
  return (
    <ol className="flex flex-col gap-2">
      {rows.map((row, index) => (
        <li
          key={`${index}-${row.name}`}
          className="border-line bg-surface-2 flex items-center gap-3 rounded-xl border-2 px-3 py-2"
        >
          <span className="font-display w-6 text-center font-extrabold">{index + 1}</span>
          <span className="min-w-0 flex-1 truncate font-bold">{row.name}</span>
          {showAttempts ? <span className="text-mute text-sm">{row.attempts} int.</span> : null}
          <span className="text-sm font-bold tabular-nums">{formatElapsed(row.timeMs)}</span>
        </li>
      ))}
    </ol>
  );
}
