-- Fase 7A: historial de cambios administrativos (especificación 12.7)
-- Cada alta, modificación o baja en las tablas de contenido queda registrada por disparadores.
-- Los disparadores se crean en cada subfase (palabras, personajes, crucigramas).
-- Este script se puede ejecutar más de una vez sin problema.

create table if not exists public.admin_audit_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor text not null,
  table_name text not null,
  record_id text,
  operation text not null check (operation in ('insert', 'update', 'delete')),
  old_data jsonb,
  new_data jsonb
);

create index if not exists admin_audit_log_created_idx on public.admin_audit_log (created_at desc);
create index if not exists admin_audit_log_record_idx on public.admin_audit_log (table_name, record_id);

-- Sin acceso para visitantes. El servidor solo puede leer y añadir:
-- el historial no se puede editar ni borrar desde la aplicación.
alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from anon, authenticated;
revoke update, delete, truncate on public.admin_audit_log from service_role;

-- Quién hace el cambio:
--  * petición con la clave del servidor -> el correo de la cabecera x-admin-email
--  * SQL Editor o scripts               -> "sql"
create or replace function public.audit_actor()
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  headers jsonb;
  claims jsonb;
begin
  begin
    headers := nullif(current_setting('request.headers', true), '')::jsonb;
    claims := nullif(current_setting('request.jwt.claims', true), '')::jsonb;
  exception when others then
    return 'sql';
  end;

  if claims ->> 'role' = 'service_role' then
    return coalesce(nullif(btrim(headers ->> 'x-admin-email'), ''), 'servidor');
  end if;

  return coalesce(claims ->> 'role', 'sql');
end;
$$;

create or replace function public.log_admin_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb;
  new_row jsonb;
begin
  if tg_op = 'INSERT' then
    new_row := to_jsonb(new);
  elsif tg_op = 'DELETE' then
    old_row := to_jsonb(old);
  else
    old_row := to_jsonb(old);
    new_row := to_jsonb(new);
    -- Una actualización que no cambia nada (salvo updated_at) no se registra.
    if (old_row - 'updated_at') = (new_row - 'updated_at') then
      return new;
    end if;
  end if;

  insert into public.admin_audit_log (actor, table_name, record_id, operation, old_data, new_data)
  values (
    public.audit_actor(),
    tg_table_name,
    coalesce(new_row ->> 'id', old_row ->> 'id'),
    lower(tg_op),
    old_row,
    new_row
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;