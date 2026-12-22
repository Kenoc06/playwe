import Link from "next/link";
import { CharacterStatusBadge } from "@/components/admin/CharacterStatusBadge";
import { Flash } from "@/components/admin/Flash";
import { adminCardClass, adminInputClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import {
  CHARACTER_STATUS_LABELS,
  TAG_SLUGS,
  type CharacterStatus,
} from "@/modules/admin/characters";
import { listAdminCharacters } from "@/services/admin-character-service";
import { normalizeSearch } from "@/utils/normalize-text";

export const metadata = { title: "Personajes" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const STATUSES: CharacterStatus[] = ["draft", "reviewed", "published"];

export default async function AdminCharactersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const q = first(params.q).trim();
  const estado = first(params.estado);
  const activo = first(params.activo);
  const fecha = first(params.fecha);

  const result = await listAdminCharacters(session.email);
  const base = adminHref("/personajes");

  if (!result.ok) {
    return (
      <p role="alert" className="text-miss font-bold">
        {result.error}
      </p>
    );
  }

  const all = result.data;
  const needle = normalizeSearch(q);
  const characters = all.filter((c) => {
    if (needle && ![c.name, ...c.aliases].some((n) => normalizeSearch(n).includes(needle)))
      return false;
    if (estado && c.status !== estado) return false;
    if (activo === "si" && !c.isActive) return false;
    if (activo === "no" && c.isActive) return false;
    if (fecha === "con" && !c.assignedDate) return false;
    if (fecha === "sin" && c.assignedDate) return false;
    return true;
  });

  const count = (status: CharacterStatus) => all.filter((c) => c.status === status).length;
  const filtering = q !== "" || estado !== "" || activo !== "" || fecha !== "";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          Personajes
        </h1>
        <div className="ml-auto flex flex-wrap gap-3">
          <Link
            href={`${base}/listas`}
            className="border-line rounded-2xl border-2 px-5 py-3 font-bold"
          >
            Listas cerradas
          </Link>
          <Link href={`${base}/nuevo`} className={primaryButtonClass}>
            Nuevo personaje
          </Link>
        </div>
      </div>

      <Flash code={first(params.ok)} />

      <p className="text-mute text-sm">
        {all.length} en total · {count("draft")} borradores · {count("reviewed")} revisados ·{" "}
        {count("published")} publicados (en el juego)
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
            placeholder="Nombre o nombre de búsqueda"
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
                {CHARACTER_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-bold">
          Visibilidad
          <select name="activo" defaultValue={activo} className={adminInputClass}>
            <option value="">Todos</option>
            <option value="si">Activos</option>
            <option value="no">Desactivados</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-bold">
          Fecha
          <select name="fecha" defaultValue={fecha} className={adminInputClass}>
            <option value="">Todos</option>
            <option value="con">Con fecha</option>
            <option value="sin">Sin fecha</option>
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

      {characters.length === 0 ? (
        <p className="text-mute">
          {all.length === 0
            ? "Todavía no hay personajes."
            : "Ningún personaje coincide con los filtros."}
        </p>
      ) : (
        <div className={`${adminCardClass} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-mute">
                <th className="py-1 pr-4 font-bold">Personaje</th>
                <th className="px-3 py-1 font-bold">Género</th>
                <th className="px-3 py-1 font-bold">Libro</th>
                <th className="px-3 py-1 font-bold">Estado</th>
                <th className="px-3 py-1 font-bold">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {characters.map((c) => (
                <tr key={c.id} className="border-line border-t-2 align-top">
                  <td className="py-2 pr-4">
                    <Link href={`${base}/${c.id}`} className="font-bold underline">
                      {c.name}
                    </Link>
                    {!c.isActive ? (
                      <span className="text-mute ml-2 text-xs font-bold">desactivado</span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {c.values[TAG_SLUGS.gender]?.[0] ?? "—"}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {c.values[TAG_SLUGS.book]?.[0] ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    <CharacterStatusBadge status={c.status} />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{c.assignedDate ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
