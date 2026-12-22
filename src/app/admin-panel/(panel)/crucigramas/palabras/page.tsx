import Link from "next/link";
import { Flash } from "@/components/admin/Flash";
import { adminCardClass, adminInputClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { listBankWords } from "@/services/admin-crossword-service";

export const metadata = { title: "Banco de palabras" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const PAGE_SIZE = 100;

export default async function BankWordsPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireAdmin();
  const params = await searchParams;
  const q = first(params.q).trim();
  const estado = first(params.estado);
  const uso = first(params.uso);
  const pagina = Math.max(1, Number.parseInt(first(params.pagina), 10) || 1);

  const result = await listBankWords(session.email);
  const base = adminHref("/crucigramas/palabras");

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
    if (needle && !w.word.includes(needle) && !w.clue.toLocaleUpperCase("es").includes(needle))
      return false;
    if (estado && w.status !== estado) return false;
    if (uso === "si" && w.usedBy === 0) return false;
    if (uso === "no" && w.usedBy > 0) return false;
    return true;
  });
  const pages = Math.max(1, Math.ceil(words.length / PAGE_SIZE));
  const current = Math.min(pagina, pages);
  const visible = words.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const filtering = q !== "" || estado !== "" || uso !== "";
  const pageHref = (n: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (estado) sp.set("estado", estado);
    if (uso) sp.set("uso", uso);
    sp.set("pagina", String(n));
    return `${base}?${sp.toString()}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href={adminHref("/crucigramas")} className="text-sm font-bold underline">
          ← Crucigramas
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
            Banco de palabras
          </h1>
          <Link href={`${base}/nueva`} className={`${primaryButtonClass} ml-auto`}>
            Nueva palabra
          </Link>
        </div>
      </div>

      <Flash code={first(params.ok)} />

      <p className="text-mute text-sm">
        {all.length} en total · {all.filter((w) => w.status === "draft").length} borradores ·{" "}
        {all.filter((w) => w.usedBy === 0).length} sin usar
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
            placeholder="Palabra o adivinanza"
            autoComplete="off"
            className={adminInputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-bold">
          Estado
          <select name="estado" defaultValue={estado} className={adminInputClass}>
            <option value="">Todos</option>
            <option value="draft">Borrador</option>
            <option value="reviewed">Revisada</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-bold">
          Uso
          <select name="uso" defaultValue={uso} className={adminInputClass}>
            <option value="">Todas</option>
            <option value="si">Usadas</option>
            <option value="no">Sin usar</option>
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

      {visible.length === 0 ? (
        <p className="text-mute">
          {all.length === 0 ? "El banco está vacío." : "Ninguna palabra coincide."}
        </p>
      ) : (
        <div className={`${adminCardClass} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-mute">
                <th className="py-1 pr-4 font-bold">Palabra</th>
                <th className="px-3 py-1 font-bold">Adivinanza</th>
                <th className="px-3 py-1 font-bold">Referencia</th>
                <th className="px-3 py-1 font-bold">Estado</th>
                <th className="px-3 py-1 font-bold">Usos</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((w) => (
                <tr key={w.id} className="border-line border-t-2 align-top">
                  <td className="py-2 pr-4 whitespace-nowrap">
                    <Link
                      href={`${base}/${w.id}`}
                      className="font-display text-lg font-extrabold tracking-wider underline"
                    >
                      {w.word}
                    </Link>
                  </td>
                  <td className="text-mute max-w-sm px-3 py-2">
                    <span className="line-clamp-2">{w.clue}</span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{w.reference}</td>
                  <td className="px-3 py-2">{w.status === "draft" ? "Borrador" : "Revisada"}</td>
                  <td className="px-3 py-2">{w.usedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 ? (
        <nav aria-label="Páginas" className="flex items-center gap-4 text-sm font-bold">
          {current > 1 ? <Link href={pageHref(current - 1)}>← Anterior</Link> : null}
          <span className="text-mute">
            Página {current} de {pages}
          </span>
          {current < pages ? <Link href={pageHref(current + 1)}>Siguiente →</Link> : null}
        </nav>
      ) : null}
    </div>
  );
}
