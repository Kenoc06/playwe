export function AttemptsChart({
  rows,
  losses,
}: {
  rows: readonly { attempts: number; count: number }[];
  losses: number;
}) {
  const max = Math.max(1, losses, ...rows.map((row) => row.count));

  const bars = [
    ...rows.map((row) => ({
      key: String(row.attempts),
      label: String(row.attempts),
      count: row.count,
      color: "bg-correct",
    })),
    { key: "lost", label: "Perdidas", count: losses, color: "bg-miss" },
  ];

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-bold">Intentos en las victorias</h3>
      <ul className="flex flex-col gap-1.5">
        {bars.map((bar) => (
          <li key={bar.key} className="flex items-center gap-2 text-sm font-bold">
            <span className="w-16 text-right tabular-nums">{bar.label}</span>
            <span className="bg-surface-2 h-5 flex-1 overflow-hidden rounded-md">
              <span
                className={`${bar.color} block h-full rounded-md`}
                style={{ width: `${(bar.count / max) * 100}%` }}
              />
            </span>
            <span className="w-6 tabular-nums">{bar.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
