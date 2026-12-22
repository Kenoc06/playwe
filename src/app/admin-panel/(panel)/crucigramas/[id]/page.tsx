import Link from "next/link";
import { notFound } from "next/navigation";
import { BoardPreview } from "@/components/admin/BoardPreview";
import { CrosswordStatusBadge } from "@/components/admin/CrosswordStatusBadge";
import { Flash } from "@/components/admin/Flash";
import { adminCardClass } from "@/components/admin/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { formatChallengeDateLabel } from "@/lib/date/format";
import { wordIdSchema } from "@/schemas/admin-word";
import { getAdminCrossword } from "@/services/admin-crossword-service";

export const metadata = { title: "Crucigrama" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CrosswordDetailPage({ params, searchParams }: Props) {
  const session = await requireAdmin();
  const { id } = await params;
  const { ok } = await searchParams;
  if (!wordIdSchema.safeParse(id).success) notFound();

  const crossword = await getAdminCrossword(session.email, id);
  if (!crossword) notFound();

  const assigned = crossword.assignedDate;
  const flash = Array.isArray(ok) ? ok[0] : ok;
  const across = crossword.entries.filter((e) => e.orientation === "across");
  const down = crossword.entries.filter((e) => e.orientation === "down");

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <Link href={adminHref("/crucigramas")} className="text-sm font-bold underline">
          ← Crucigramas
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
            {assigned ? formatChallengeDateLabel(assigned) : "Crucigrama sin fecha"}
          </h1>
          <CrosswordStatusBadge status={crossword.status} />
        </div>
      </div>

      <Flash code={flash} />

      <section className={`${adminCardClass} flex flex-col gap-4`} aria-labelledby="tablero">
        <h2 id="tablero" className="font-display text-xl font-extrabold">
          Tablero {crossword.width}×{crossword.height}
        </h2>
        <BoardPreview
          board={{
            width: crossword.width,
            height: crossword.height,
            rows: crossword.rows,
            entries: crossword.entries,
          }}
        />
        {(
          [
            ["Horizontales", across],
            ["Verticales", down],
          ] as const
        ).map(([title, list]) => (
          <div key={title}>
            <h3 className="font-bold">{title}</h3>
            <ul className="text-sm">
              {list.map((e) => (
                <li key={e.id} className="py-0.5">
                  <strong>{e.number}.</strong> {e.word} ({e.length}) — {e.clue} ({e.reference})
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}