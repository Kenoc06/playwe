import Link from "next/link";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { getChallengeDate } from "@/lib/date/panama";
import { getChallengeCalendar } from "@/services/admin-challenge-service";

export const metadata = { title: "Resumen" };

export default async function AdminHomePage() {
  const session = await requireAdmin();
  const today = getChallengeDate();
  const result = await getChallengeCalendar(session.email, 7);

  const upcoming = result.ok ? result.data.filter((day) => day.date >= today) : [];
  const todayRow = upcoming.find((day) => day.date === today);
  const missingDays = upcoming.filter(
    (day) => !day.word || !day.character || !day.crossword,
  ).length;
  const issueDays = upcoming.filter((day) =>
    [day.word, day.character, day.crossword].some((item) => item?.issue),
  ).length;

  const todayItems = [
    { label: "Palabra", item: todayRow?.word ?? null },
    { label: "Personaje", item: todayRow?.character ?? null },
    { label: "Crucigrama", item: todayRow?.crossword ?? null },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          Resumen
        </h1>
        <p className="text-mute mt-2 text-sm">Sesión iniciada como {session.email}.</p>
      </div>

      {!result.ok ? (
        <p role="alert" className="text-miss font-bold">
          {result.error}
        </p>
      ) : (
        <>
          <section className={`${adminCardClass} flex flex-col gap-3`} aria-labelledby="hoy">
            <h2 id="hoy" className="font-display text-xl font-extrabold">
              Hoy ({today})
            </h2>
            <ul className="flex flex-col gap-1 text-sm">
              {todayItems.map(({ label, item }) => (
                <li key={label}>
                  <strong>{label}:</strong>{" "}
                  {item ? (
                    <>
                      {item.label}
                      {item.issue ? (
                        <span className="text-miss font-bold"> ⚠ {item.issue}</span>
                      ) : null}
                    </>
                  ) : (
                    <span className="text-miss font-bold">sin asignar</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className={`${adminCardClass} flex flex-col gap-3`} aria-labelledby="proximos">
            <h2 id="proximos" className="font-display text-xl font-extrabold">
              Próximos 7 días
            </h2>
            <p className="text-sm">
              {missingDays === 0
                ? "Todos los días tienen sus tres desafíos."
                : `${missingDays} ${missingDays === 1 ? "día tiene" : "días tienen"} algún desafío sin asignar.`}
              {issueDays > 0 ? ` ${issueDays} con avisos.` : ""}
            </p>
            <div>
              <Link href={adminHref("/desafios")} className="font-bold underline">
                Ver el calendario de desafíos
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
