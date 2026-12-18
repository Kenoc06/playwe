import { formatElapsed } from "@/lib/date/format";
import type { LeaderboardRow } from "@/schemas/leaderboard";

export function LeaderboardList({ rows }: { rows: readonly LeaderboardRow[] | null }) {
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
          className="flex items-center gap-3 rounded-xl border-2 border-line bg-surface-2 px-3 py-2"
        >
          <span className="w-6 text-center font-display font-extrabold">{index + 1}</span>
          <span className="min-w-0 flex-1 truncate font-bold">{row.name}</span>
          <span className="text-sm text-mute">{row.attempts} int.</span>
          <span className="text-sm font-bold tabular-nums">{formatElapsed(row.timeMs)}</span>
        </li>
      ))}
    </ol>
  );
}