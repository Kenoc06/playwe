import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail, ok, type ServiceResult } from "@/modules/admin/result";
import type { AuditOperation, AuditRow } from "@/modules/admin/audit";

export const AUDIT_PAGE_SIZE = 30;

export type AuditFilters = {
  table: string | null;
  operation: AuditOperation | null;
  page: number;
};

export type AuditPage = { rows: AuditRow[]; total: number };

export async function listAuditEntries(
  actor: string,
  filters: AuditFilters,
): Promise<ServiceResult<AuditPage>> {
  const from = (filters.page - 1) * AUDIT_PAGE_SIZE;

  let query = createAdminClient(actor)
    .from("admin_audit_log")
    .select("id, created_at, actor, table_name, record_id, operation, old_data, new_data", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + AUDIT_PAGE_SIZE - 1);

  if (filters.table) query = query.eq("table_name", filters.table);
  if (filters.operation) query = query.eq("operation", filters.operation);

  const { data, error, count } = await query;
  if (error) {
    console.error("listAuditEntries", error);
    return fail("No se pudo cargar el historial.");
  }

  return ok({
    total: count ?? 0,
    rows: (data ?? []).map((row) => ({
      id: Number(row.id),
      createdAt: row.created_at as string,
      actor: row.actor as string,
      tableName: row.table_name as string,
      recordId: (row.record_id as string | null) ?? null,
      operation: row.operation as AuditOperation,
      oldData: (row.old_data as Record<string, unknown> | null) ?? null,
      newData: (row.new_data as Record<string, unknown> | null) ?? null,
    })),
  });
}
