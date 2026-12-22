-- Fase 7C: guardado atómico de personajes, historial de cambios y permisos del panel.
-- Se puede ejecutar más de una vez sin problema.

create or replace function public.admin_save_character(
  p_id uuid,
  p_name text,
  p_info text,
  p_description text,
  p_refs text[],
  p_status text,
  p_active boolean,
  p_aliases jsonb,  -- [{ "alias": "...", "search_key": "..." }] en el orden en que se muestran
  p_tags jsonb      -- [{ "slug": "ocupacion", "value": "Pastor", "detail": null }]
) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_status not in ('draft', 'reviewed', 'published') then
    raise exception 'Estado no válido: %', p_status;
  end if;

  if (
    select count(*)
    from jsonb_to_recordset(p_tags) as x(slug text, value text, detail text)
    where x.slug = 'cualidad'
  ) > 2 then
    raise exception 'Cualidad: máximo 2 valores por personaje';
  end if;

  if p_id is null then
    insert into public.characters (primary_name, name_info, description, scripture_references, status, is_active)
    values (p_name, p_info, p_description, p_refs, p_status, p_active)
    returning id into v_id;
  else
    update public.characters
       set primary_name = p_name,
           name_info = p_info,
           description = p_description,
           scripture_references = p_refs,
           status = p_status,
           is_active = p_active
     where id = p_id
    returning id into v_id;

    if v_id is null then
      raise exception 'El personaje ya no existe' using errcode = 'P0002';
    end if;
  end if;

  -- Nombres de búsqueda
  delete from public.character_aliases a
   where a.character_id = v_id
     and a.search_key not in (
       select x.search_key from jsonb_to_recordset(p_aliases) as x(alias text, search_key text)
     );

  insert into public.character_aliases (character_id, alias, search_key, display_order)
  select v_id, x.alias, x.search_key, (x.ord - 1)::smallint
    from jsonb_to_recordset(p_aliases) with ordinality as x(alias text, search_key text, ord bigint)
  on conflict (character_id, search_key) do update
    set alias = excluded.alias,
        display_order = excluded.display_order
    where (public.character_aliases.alias, public.character_aliases.display_order)
          is distinct from (excluded.alias, excluded.display_order);

  -- Etiquetas
  delete from public.character_tag_values v
   where v.character_id = v_id
     and not exists (
       select 1
         from jsonb_to_recordset(p_tags) as x(slug text, value text, detail text)
         join public.character_tags t on t.slug = x.slug
        where t.id = v.tag_id and x.value = v.value
     );

  insert into public.character_tag_values (character_id, tag_id, value, detail)
  select v_id, t.id, x.value, x.detail
    from jsonb_to_recordset(p_tags) as x(slug text, value text, detail text)
    join public.character_tags t on t.slug = x.slug
  on conflict (character_id, tag_id, value) do update
    set detail = excluded.detail
    where public.character_tag_values.detail is distinct from excluded.detail;

  return v_id;
end;
$$;

revoke all on function public.admin_save_character(uuid, text, text, text, text[], text, boolean, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.admin_save_character(uuid, text, text, text, text[], text, boolean, jsonb, jsonb)
  to service_role;

-- Permisos del panel (solo el servidor usa service_role)
grant select, insert, update, delete on public.characters to service_role;
grant select, insert, update, delete on public.character_aliases to service_role;
grant select on public.character_tags to service_role;
grant select, insert, update, delete on public.character_tag_options to service_role;
grant select, insert, update, delete on public.character_tag_values to service_role;
grant select, insert, update, delete on public.daily_characters to service_role;

-- Historial de cambios: se quitan disparadores anteriores y se crean los definitivos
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
      and c.relname in (
        'characters', 'character_aliases', 'character_tag_options',
        'character_tag_values', 'daily_characters'
      )
  loop
    execute format('drop trigger %I on public.%I', t.tgname, t.table_name);
  end loop;
end $$;

create trigger characters_audit
  after insert or update or delete on public.characters
  for each row execute function public.log_admin_change();

create trigger character_aliases_audit
  after insert or update or delete on public.character_aliases
  for each row execute function public.log_admin_change();

create trigger character_tag_options_audit
  after insert or update or delete on public.character_tag_options
  for each row execute function public.log_admin_change();

create trigger character_tag_values_audit
  after insert or update or delete on public.character_tag_values
  for each row execute function public.log_admin_change();

create trigger daily_characters_audit
  after insert or update or delete on public.daily_characters
  for each row execute function public.log_admin_change();