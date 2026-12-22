import Link from "next/link";
import { adminCardClass, adminInputClass } from "@/components/admin/styles";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { primaryButtonClass } from "@/components/shared/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import {
  DIFFICULTY_LABELS,
  WORD_STATUS_LABELS,
  type Difficulty,
  type WordStatus,
} from "@/modules/admin/words";
import { listAdminWords } from "@/services/admin-word-service";
import { Flash } from "@/components/admin/Flash";

export const metadata = { title: "Palabras" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const STATUSES: WordStatus[] = ["draft", "reviewed", "scheduled", "published"];

export default async function AdminWordsPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireAdmin();
  const params = await searchParams;
  const q = first(params.q).trim();
  const estado = first(params.estado);
  const activa = first(params.activa);
  const ok = first(params.ok);

  const result = await listAdminWords(session.email);
  if (!result.ok) {
    return (
      <p role="alert" className="text-miss font-bold">
        {result.error}
      </p>
    );
  }

  const all = result.data;
  const needle = q.toLocaleUpperCase("es");
  const words = all.filter((w) => {
    if (needle && !w.word.includes(needle) && !w.hint.toLocaleUpperCase("es").includes(needle))
      return false;
    if (estado && w.status !== estado) return false;
    if (activa === "si" && !w.isActive) return false;
    if (activa === "no" && w.isActive) return false;
    return true;
  });

  const count = (status: WordStatus) => all.filter((w) => w.status === status).length;
  const filtering = q !== "" || estado !== "" || activa !== "";
  const base = adminHref("/palabras");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          Palabras
        </h1>
        <Link href={`${base}/nueva`} className={`${primaryButtonClass} ml-auto`}>
          Nueva palabra
        </Link>
      </div>
      <Flash code={ok} />
      <p className="text-mute text-sm">
        {all.length} en total · {count("draft")} borradores · {count("reviewed")} revisadas sin
        fecha · {count("scheduled")} programadas · {count("published")} publicadas
      </p>

      <form
        method="get"
        action={base}
        className={`${adminCardClass} flex flex-wrap items-end gap-3`}
      >
        <label className="flex min-w-48 flex-1 flex-col gap-1.5 text-sm font-bold">
          Buscar
          <input
            name="q"
            defaultValue={q}
            placeholder="Palabra o pista"
            autoComplete="off"
            className={adminInputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-bold">
          Estado
          <select name="estado" defaultValue={estado} className={adminInputClass}>
            <option value="">Todos</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {WORD_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-bold">
          Visibilidad
          <select name="activa" defaultValue={activa} className={adminInputClass}>
            <option value="">Todas</option>
            <option value="si">Activas</option>
            <option value="no">Desactivadas</option>
          </select>
        </label>
        <button type="submit" className={primaryButtonClass}>
          Filtrar
        </button>
        {filtering ? (
          <Link href={base} className="self-center text-sm font-bold underline">
            Limpiar
          </Link>
        ) : null}
      </form>

      {words.length === 0 ? (
        <p className="text-mute">
          {all.length === 0
            ? "Todavía no hay palabras."
            : "Ninguna palabra coincide con los filtros."}
        </p>
      ) : (
        <div className={`${adminCardClass} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-mute">
                <th className="py-1 pr-4 font-bold">Palabra</th>
                <th className="px-3 py-1 font-bold">Dificultad</th>
                <th className="px-3 py-1 font-bold">Categoría</th>
                <th className="px-3 py-1 font-bold">Estado</th>
                <th className="px-3 py-1 font-bold">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {words.map((w) => (
                <tr key={w.id} className="border-line border-t-2 align-top">
                  <td className="py-2 pr-4">
                    <Link
                      href={`${base}/${w.id}`}
                      className="font-display text-lg font-extrabold tracking-wider underline"
                    >
                      {w.word}
                    </Link>
                    {!w.isActive ? (
                      <span className="text-mute ml-2 text-xs font-bold">desactivada</span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {w.difficulty
                      ? (DIFFICULTY_LABELS[w.difficulty as Difficulty] ?? w.difficulty)
                      : "—"}
                  </td>
                  <td className="px-3 py-2">{w.category ?? "—"}</td>
                  <td className="px-3 py-2">
                    <StatusBadge status={w.status} />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {w.assignedDate ?? "—"}
                    {w.assignedDate && !w.isActive ? (
                      <span
                        title="Está desactivada: ese día no se podrá jugar"
                        className="text-miss ml-1"
                      >
                        ⚠
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
