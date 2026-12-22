import Link from "next/link";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { formatChallengeDateLabel } from "@/lib/date/format";
import { getChallengeDate } from "@/lib/date/panama";
import { getChallengeCalendar, type ChallengeItem } from "@/services/admin-challenge-service";

export const metadata = { title: "Desafíos" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const RANGES = [14, 30, 60] as const;

function Cell({
  item,
  href,
  missingHref,
  future,
}: {
  item: ChallengeItem | null;
  href: string;
  missingHref: string;
  future: boolean;
}) {
  if (!item) {
    if (!future) return <span className="text-mute">—</span>;
    return (
      <Link href={missingHref} className="text-miss font-bold underline">
        Falta asignar
      </Link>
    );
  }
  return (
    <div>
      <Link href={`${href}/${item.id}`} className="font-bold underline">
        {item.label}
      </Link>
      {item.issue ? (
        <p role="alert" className="text-miss text-xs font-bold">
          ⚠ {item.issue}
        </p>
      ) : null}
    </div>
  );
}

export default async function ChallengesPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireAdmin();
  const params = await searchParams;
  const requested = Number.parseInt(first(params.dias), 10);
  const days = (RANGES as readonly number[]).includes(requested) ? requested : 14;

  const result = await listCalendar(session.email, days);
  const today = getChallengeDate();

  if (!result.ok) {
    return (
      <p role="alert" className="text-miss font-bold">
        {result.error}
      </p>
    );
  }

  const rows = result.data;
  const upcoming = rows.filter((day) => day.date >= today);
  const missing = upcoming.reduce(
    (total, day) => total + (day.word ? 0 : 1) + (day.character ? 0 : 1) + (day.crossword ? 0 : 1),
    0,
  );
  const issues = rows.filter(
    (day) =>
      day.date >= today && [day.word, day.character, day.crossword].some((item) => item?.issue),
  ).length;

  const wordsHref = adminHref("/palabras");
  const charactersHref = adminHref("/personajes");
  const crosswordsHref = adminHref("/crucigramas");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        Desafíos
      </h1>

      <p className="text-mute text-sm">
        Los próximos {days} días:{" "}
        {missing === 0 ? "todos los desafíos están asignados" : `${missing} por asignar`}
        {issues > 0 ? ` · ${issues} con avisos` : ""}. Los desafíos cambian a las 00:00 de Panamá.
      </p>

      <nav aria-label="Rango" className="flex flex-wrap items-center gap-3 text-sm font-bold">
        {RANGES.map((range) => (
          <Link
            key={range}
            href={`${adminHref("/desafios")}?dias=${range}`}
            className={`rounded-xl border-2 px-3 py-1.5 ${range === days ? "border-line bg-surface" : "border-transparent underline"}`}
          >
            {range} días
          </Link>
        ))}
      </nav>

      <div className={`${adminCardClass} overflow-x-auto`}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-mute">
              <th className="py-1 pr-4 font-bold">Día</th>
              <th className="px-3 py-1 font-bold">Palabra</th>
              <th className="px-3 py-1 font-bold">Personaje</th>
              <th className="px-3 py-1 font-bold">Crucigrama</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((day) => {
              const future = day.date >= today;
              return (
                <tr
                  key={day.date}
                  className={`border-line border-t-2 align-top ${day.date === today ? "bg-surface" : ""}`}
                >
                  <td className="py-2 pr-4 whitespace-nowrap">
                    <span className="font-bold">{formatChallengeDateLabel(day.date)}</span>
                    <span className="text-mute block text-xs">
                      {day.date}
                      {day.date === today ? " · hoy" : ""}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <Cell
                      item={day.word}
                      href={wordsHref}
                      missingHref={`${wordsHref}?estado=reviewed`}
                      future={future}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Cell
                      item={day.character}
                      href={charactersHref}
                      missingHref={`${charactersHref}?estado=published&fecha=sin`}
                      future={future}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Cell
                      item={day.crossword}
                      href={crosswordsHref}
                      missingHref={`${crosswordsHref}?estado=reviewed`}
                      future={future}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-mute text-sm">
        Para asignar un desafío, abre una palabra, un personaje o un crucigrama listo y pulsa
        Programar. Un día sin los tres desafíos deja a los jugadores sin ese modo.
      </p>
    </div>
  );
}

function listCalendar(actor: string, days: number) {
  return getChallengeCalendar(actor, days);
}
