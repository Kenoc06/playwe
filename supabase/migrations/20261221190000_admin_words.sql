-- Fase 7B: estado de las palabras y registro de cambios.
-- Se puede ejecutar más de una vez sin problema.

-- 1) Estado de la palabra (las que ya existen quedan como "reviewed")
alter table public.words add column if not exists status text not null default 'reviewed';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'words_status_check') then
    alter table public.words
      add constraint words_status_check
      check (status in ('draft', 'reviewed', 'scheduled', 'published'));
  end if;
end $$;

-- Las palabras nuevas empiezan como borrador
alter table public.words alter column status set default 'draft';

-- 2) Historial de cambios: se quitan disparadores de auditoría anteriores y se crean los definitivos
do $$
declare
  t record;
begin
  for t in
    select c.relname as table_name, g.tgname
    from pg_trigger g
    join pg_class c on c.oid = g.tgrelid
    where not g.tgisinternal
      and g.tgfoid = 'public.log_admin_change'::regproc
      and c.relname in ('words', 'daily_words')
  loop
    execute format('drop trigger %I on public.%I', t.tgname, t.table_name);
  end loop;
end $$;

create trigger words_audit
  after insert or update or delete on public.words
  for each row execute function public.log_admin_change();

create trigger daily_words_audit
  after insert or update or delete on public.daily_words
  for each row execute function public.log_admin_change();

  
-- 3) Permisos del panel administrativo (solo el servidor usa service_role)
grant select, insert, update, delete on public.words to service_role;
grant select, insert, update, delete on public.daily_words to service_role;