import Link from "next/link";
import { ConfirmActionForm } from "@/components/admin/ConfirmActionForm";
//import { Flash } from "@/components/admin/Flash";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { formatChallengeDateLabel } from "@/lib/date/format";
import { getChallengeDate } from "@/lib/date/panama";
import {
  RANKING_MODES,
  RETENTION_DAYS,
  formatDuration,
  isRankingMode,
  rankingDates,
  rankingModeLabel,
} from "@/modules/admin/rankings";
import { getRankingCounts, listRankingEntries } from "@/services/admin-ranking-service";
import { deleteRankingEntryAction } from "./actions";

export const metadata = { title: "Rankings" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

export default async function RankingsPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireAdmin();
  const params = await searchParams;

  const today = getChallengeDate();
  const dates = rankingDates(today);
  const requestedMode = first(params.modo);
  const mode = isRankingMode(requestedMode) ? requestedMode : "word";
  const requestedDate = first(params.fecha);
  const date = dates.includes(requestedDate) ? requestedDate : today;

  const [entries, counts] = await Promise.all([
    listRankingEntries(session.email, mode, date),
    getRankingCounts(session.email),
  ]);
  const countOf = (m: string, d: string) => (counts.ok ? (counts.data.get(`${m}|${d}`) ?? 0) : 0);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        Rankings
      </h1>

      {first(params.ok) === "eliminado" ? (
        <p
          role="status"
          className="border-line bg-correct text-on-accent rounded-2xl border-2 px-4 py-3 font-bold"
        >
          Resultado eliminado.
        </p>
      ) : null}

      <p className="text-mute text-sm">
        Resultados que los jugadores publicaron voluntariamente. Solo se conservan los últimos{" "}
        {RETENTION_DAYS} días: los anteriores se eliminan solos. Elimina aquí los nombres
        inadecuados.
      </p>

      <nav aria-label="Modo" className="flex flex-wrap items-center gap-3 text-sm font-bold">
        {RANKING_MODES.map((item) => (
          <Link
            key={item.value}
            href={`${adminHref("/rankings")}?modo=${item.value}&fecha=${date}`}
            className={`rounded-xl border-2 px-3 py-1.5 ${item.value === mode ? "border-line bg-surface" : "border-transparent underline"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <nav aria-label="Fecha" className="flex flex-wrap items-center gap-2 text-sm">
        {dates.map((d) => (
          <Link
            key={d}
            href={`${adminHref("/rankings")}?modo=${mode}&fecha=${d}`}
            className={`rounded-xl border-2 px-3 py-1.5 font-bold ${d === date ? "border-line bg-surface" : "border-transparent underline"}`}
          >
            {d === today ? "Hoy" : d.slice(5)}{" "}
            <span className="text-mute font-normal">({countOf(mode, d)})</span>
          </Link>
        ))}
      </nav>

      <section className={`${adminCardClass} flex flex-col gap-3`} aria-labelledby="ranking">
        <h2 id="ranking" className="font-display text-xl font-extrabold">
          {rankingModeLabel(mode)} · {formatChallengeDateLabel(date)}
        </h2>

        {!entries.ok ? (
          <p role="alert" className="text-miss font-bold">
            {entries.error}
          </p>
        ) : entries.data.length === 0 ? (
          <p className="text-mute text-sm">Nadie ha publicado resultado para este día.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-mute">
                  <th className="py-1 pr-3 font-bold">#</th>
                  <th className="px-3 py-1 font-bold">Nombre</th>
                  {mode !== "crossword" ? <th className="px-3 py-1 font-bold">Intentos</th> : null}
                  <th className="px-3 py-1 font-bold">Tiempo</th>
                  <th className="px-3 py-1 font-bold">Acción</th>
                </tr>
              </thead>
              <tbody>
                {entries.data.map((entry, index) => (
                  <tr key={entry.id} className="border-line border-t-2 align-top">
                    <td className="py-2 pr-3">{index + 1}</td>
                    <td className="px-3 py-2 font-bold break-all">{entry.displayName}</td>
                    {mode !== "crossword" ? <td className="px-3 py-2">{entry.attempts}</td> : null}
                    <td className="px-3 py-2 whitespace-nowrap">
                      {formatDuration(entry.completionMs)}
                    </td>
                    <td className="px-3 py-2">
                      <ConfirmActionForm
                        action={deleteRankingEntryAction}
                        wordId={entry.id}
                        label="Eliminar"
                        pendingLabel="Eliminando…"
                        confirmMessage={`¿Eliminar el resultado de "${entry.displayName}"? No se puede deshacer.`}
                        danger
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
