import Link from "next/link";
import { CrosswordStatusBadge } from "@/components/admin/CrosswordStatusBadge";
import { Flash } from "@/components/admin/Flash";
import { adminCardClass, adminInputClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { CROSSWORD_STATUS_LABELS, type CrosswordStatus } from "@/modules/admin/crosswords";
import { listAdminCrosswords } from "@/services/admin-crossword-service";

export const metadata = { title: "Crucigramas" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const STATUSES: CrosswordStatus[] = ["draft", "reviewed", "scheduled", "published"];

export default async function AdminCrosswordsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const estado = first(params.estado);

  const result = await listAdminCrosswords(session.email);
  const base = adminHref("/crucigramas");

  if (!result.ok) {
    return (
      <p role="alert" className="text-miss font-bold">
        {result.error}
      </p>
    );
  }

  const all = result.data;
  const crosswords = estado ? all.filter((c) => c.status === estado) : all;
  const count = (status: CrosswordStatus) => all.filter((c) => c.status === status).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          Crucigramas
        </h1>
        <div className="ml-auto flex flex-wrap gap-3">
          <Link
            href={`${base}/palabras`}
            className="border-line rounded-2xl border-2 px-5 py-3 font-bold"
          >
            Banco de palabras
          </Link>
          <Link href={`${base}/nuevo`} className={primaryButtonClass}>
            Nuevo crucigrama
          </Link>
        </div>
      </div>

      <Flash code={first(params.ok)} />

      <p className="text-mute text-sm">
        {all.length} en total · {count("draft")} borradores · {count("reviewed")} revisados sin
        fecha · {count("scheduled")} programados · {count("published")} publicados
      </p>

      <form
        method="get"
        action={base}
        className={`${adminCardClass} flex flex-wrap items-end gap-3`}
      >
        <label className="flex flex-col gap-1.5 text-sm font-bold">
          Estado
          <select name="estado" defaultValue={estado} className={adminInputClass}>
            <option value="">Todos</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {CROSSWORD_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={primaryButtonClass}>
          Filtrar
        </button>
        {estado ? (
          <Link href={base} className="self-center text-sm font-bold underline">
            Limpiar
          </Link>
        ) : null}
      </form>

      {crosswords.length === 0 ? (
        <p className="text-mute">
          {all.length === 0
            ? "Todavía no hay crucigramas."
            : "Ningún crucigrama coincide con el filtro."}
        </p>
      ) : (
        <div className={`${adminCardClass} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-mute">
                <th className="py-1 pr-4 font-bold">Fecha</th>
                <th className="px-3 py-1 font-bold">Estado</th>
                <th className="px-3 py-1 font-bold">Tamaño</th>
                <th className="px-3 py-1 font-bold">Palabras</th>
              </tr>
            </thead>
            <tbody>
              {crosswords.map((c) => (
                <tr key={c.id} className="border-line border-t-2 align-top">
                  <td className="py-2 pr-4 whitespace-nowrap">
                    <Link href={`${base}/${c.id}`} className="font-bold underline">
                      {c.assignedDate ?? "Sin fecha"}
                    </Link>
                  </td>
                  <td className="px-3 py-2">
                    <CrosswordStatusBadge status={c.status} />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {c.width}×{c.height}
                  </td>
                  <td className="text-mute px-3 py-2">{c.entries.map((e) => e.word).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
