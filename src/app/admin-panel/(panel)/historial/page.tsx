import Link from "next/link";
import { adminCardClass, adminInputClass, adminLabelClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import {
  AUDIT_OPERATIONS,
  AUDIT_TABLES,
  auditTableLabel,
  diffChanges,
  isAuditOperation,
  isAuditTable,
  summarizeAudit,
} from "@/modules/admin/audit";
import { AUDIT_PAGE_SIZE, listAuditEntries } from "@/services/admin-audit-service";

export const metadata = { title: "Historial" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString("es", {
    timeZone: "America/Panama",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function AuditPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await requireAdmin();
  const params = await searchParams;

  const requestedTable = first(params.tabla);
  const requestedOperation = first(params.operacion);
  const table = isAuditTable(requestedTable) ? requestedTable : null;
  const operation = isAuditOperation(requestedOperation) ? requestedOperation : null;
  const requestedPage = Number.parseInt(first(params.pagina), 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const result = await listAuditEntries(session.email, { table, operation, page });

  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    if (table) query.set("tabla", table);
    if (operation) query.set("operacion", operation);
    query.set("pagina", String(target));
    return `${adminHref("/historial")}?${query.toString()}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        Historial
      </h1>

      <p className="text-mute text-sm">
        Registro de los cambios hechos en el contenido: quién, cuándo y qué valor tenía antes y
        después. Horas de Panamá.
      </p>

      <form method="get" className={`${adminCardClass} flex flex-wrap items-end gap-4`}>
        <div className="flex flex-col gap-1">
          <label htmlFor="tabla" className={adminLabelClass}>
            Elemento
          </label>
          <select id="tabla" name="tabla" defaultValue={table ?? ""} className={adminInputClass}>
            <option value="">Todos</option>
            {AUDIT_TABLES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="operacion" className={adminLabelClass}>
            Operación
          </label>
          <select
            id="operacion"
            name="operacion"
            defaultValue={operation ?? ""}
            className={adminInputClass}
          >
            <option value="">Todas</option>
            {AUDIT_OPERATIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={primaryButtonClass}>
          Filtrar
        </button>
        {table || operation ? (
          <Link href={adminHref("/historial")} className="py-3 text-sm font-bold underline">
            Quitar filtros
          </Link>
        ) : null}
      </form>

      {!result.ok ? (
        <p role="alert" className="text-miss font-bold">
          {result.error}
        </p>
      ) : result.data.rows.length === 0 ? (
        <p className="text-mute text-sm">No hay cambios registrados con estos filtros.</p>
      ) : (
        <>
          <p className="text-mute text-sm">
            {result.data.total} {result.data.total === 1 ? "cambio" : "cambios"}.
          </p>

          <ul className="flex flex-col gap-3">
            {result.data.rows.map((row) => {
              const changes = diffChanges(row.oldData, row.newData);
              return (
                <li key={row.id} className={`${adminCardClass} flex flex-col gap-2`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-bold">{summarizeAudit(row)}</p>
                    <p className="text-mute text-xs">{formatWhen(row.createdAt)}</p>
                  </div>
                  <p className="text-mute text-xs">
                    {auditTableLabel(row.tableName)} · por {row.actor}
                  </p>
                  {changes.length > 0 ? (
                    <details className="text-sm">
                      <summary className="cursor-pointer font-bold">
                        Ver detalle ({changes.length} {changes.length === 1 ? "campo" : "campos"})
                      </summary>
                      <ul className="mt-2 flex flex-col gap-1">
                        {changes.map((change) => (
                          <li key={change.field} className="wrap-break-word">
                            <strong>{change.label}:</strong>{" "}
                            {change.before !== null && change.after !== null ? (
                              <>
                                {change.before} → {change.after}
                              </>
                            ) : (
                              (change.after ?? change.before)
                            )}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {result.data.total > AUDIT_PAGE_SIZE ? (
            <nav aria-label="Páginas" className="flex items-center gap-4 text-sm font-bold">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} className="underline">
                  ← Más recientes
                </Link>
              ) : null}
              <span className="text-mute font-normal">
                Página {page} de {Math.ceil(result.data.total / AUDIT_PAGE_SIZE)}
              </span>
              {page * AUDIT_PAGE_SIZE < result.data.total ? (
                <Link href={pageHref(page + 1)} className="underline">
                  Más antiguos →
                </Link>
              ) : null}
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
