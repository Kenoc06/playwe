-- Nombres para el autocompletado (solo personajes publicados y activos).
create or replace function public.get_character_names()
returns table (id uuid, primary_name text, aliases text[])
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.primary_name,
    coalesce(
      (select array_agg(a.alias order by a.display_order, a.alias)
         from public.character_aliases a
        where a.character_id = c.id),
      '{}'::text[]
    )
  from public.characters c
  where c.status = 'published' and c.is_active
  order by c.primary_name;
$$;

-- Comparación interna. No es accesible para visitantes.
-- Verde: conjuntos de valores idénticos. Amarillo: comparten al menos uno. Rojo: ninguno.
-- La comparación usa los valores oficiales; la forma femenina solo cambia lo que se muestra.
create or replace function public.character_comparison(p_guess_id uuid, p_target_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_feminine boolean;
  v_tags jsonb;
begin
  select c.primary_name into v_name
  from public.characters c
  where c.id = p_guess_id and c.status = 'published' and c.is_active;

  if v_name is null then
    return null;
  end if;

  select exists (
    select 1
    from public.character_tag_values v
    join public.character_tags t on t.id = v.tag_id
    where v.character_id = p_guess_id and t.slug = 'genero' and v.value = 'Femenino'
  ) into v_feminine;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('slug', x.slug, 'name', x.name, 'values', x.shown, 'status', x.status)
      order by x.display_order
    ),
    '[]'::jsonb
  )
  into v_tags
  from (
    select t.slug, t.name, t.display_order,
      (select coalesce(
         jsonb_agg(
           case when v_feminine and o.feminine_value is not null then o.feminine_value else gv.value end
           order by o.display_order
         ),
         '[]'::jsonb)
         from public.character_tag_values gv
         join public.character_tag_options o on o.tag_id = gv.tag_id and o.value = gv.value
        where gv.character_id = p_guess_id and gv.tag_id = t.id) as shown,
      case
        when coalesce(
               (select array_agg(gv.value order by gv.value)
                  from public.character_tag_values gv
                 where gv.character_id = p_guess_id and gv.tag_id = t.id),
               '{}'::text[])
           = coalesce(
               (select array_agg(tv.value order by tv.value)
                  from public.character_tag_values tv
                 where tv.character_id = p_target_id and tv.tag_id = t.id),
               '{}'::text[])
          then 'green'
        when exists (
               select 1
                 from public.character_tag_values gv
                 join public.character_tag_values tv
                   on tv.tag_id = gv.tag_id and tv.value = gv.value
                where gv.character_id = p_guess_id
                  and tv.character_id = p_target_id
                  and gv.tag_id = t.id)
          then 'yellow'
        else 'red'
      end as status
    from public.character_tags t
    where t.is_comparable
  ) x;

  return jsonb_build_object(
    'id', p_guess_id,
    'name', v_name,
    'correct', p_guess_id = p_target_id,
    'tags', v_tags
  );
end;
$$;

-- ¿Hay personaje asignado para esa fecha? (solo fechas hasta hoy en Panamá)
create or replace function public.daily_character_exists(p_date date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.daily_characters d
    join public.characters c on c.id = d.character_id
    where d.challenge_date = p_date
      and p_date <= (now() at time zone 'America/Panama')::date
      and c.status = 'published' and c.is_active
  );
$$;

-- Compara un intento con el personaje de esa fecha. Solo devuelve colores.
create or replace function public.compare_daily_character_guess(p_date date, p_guess_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_target uuid;
begin
  if p_date > (now() at time zone 'America/Panama')::date then
    return null;
  end if;

  select d.character_id into v_target
  from public.daily_characters d
  join public.characters c on c.id = d.character_id
  where d.challenge_date = p_date and c.status = 'published' and c.is_active;

  if v_target is null then
    return null;
  end if;

  return public.character_comparison(p_guess_id, v_target);
end;
$$;

revoke all on function public.character_comparison(uuid, uuid) from public, anon, authenticated;
revoke all on function public.get_character_names() from public;
revoke all on function public.daily_character_exists(date) from public;
revoke all on function public.compare_daily_character_guess(date, uuid) from public;

grant execute on function public.get_character_names() to anon, authenticated;
grant execute on function public.daily_character_exists(date) to anon, authenticated;
grant execute on function public.compare_daily_character_guess(date, uuid) to anon, authenticated;