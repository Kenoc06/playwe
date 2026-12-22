-- El panel puede leer el historial (solo lectura: no se puede editar ni borrar desde la app).
grant select on public.admin_audit_log to service_role;