-- Ficha completa de un personaje (se entrega solo al acertar). Muestra la forma femenina si corresponde.
create or replace function public.get_character_sheet(p_character_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_character record;
  v_feminine boolean;
  v_tags jsonb;
begin
  select c.id, c.primary_name, c.name_info, c.description, c.scripture_references
  into v_character
  from public.characters c
  where c.id = p_character_id and c.status = 'published' and c.is_active;

  if not found then
    return null;
  end if;

  select exists (
    select 1
    from public.character_tag_values v
    join public.character_tags t on t.id = v.tag_id
    where v.character_id = p_character_id and t.slug = 'genero' and v.value = 'Femenino'
  ) into v_feminine;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('slug', t.slug, 'name', t.name, 'values', x.vals)
      order by t.display_order
    ),
    '[]'::jsonb
  )
  into v_tags
  from public.character_tags t
  join lateral (
    select jsonb_agg(
      (case when v_feminine and o.feminine_value is not null then o.feminine_value else v.value end)
        || coalesce(': ' || v.detail, '')
      order by o.display_order, v.value
    ) as vals
    from public.character_tag_values v
    join public.character_tag_options o on o.tag_id = v.tag_id and o.value = v.value
    where v.character_id = p_character_id and v.tag_id = t.id
  ) x on x.vals is not null;

  return jsonb_build_object(
    'id', v_character.id,
    'name', v_character.primary_name,
    'nameInfo', v_character.name_info,
    'description', v_character.description,
    'references', to_jsonb(v_character.scripture_references),
    'tags', v_tags
  );
end;
$$;

revoke all on function public.get_character_sheet(uuid) from public;
grant execute on function public.get_character_sheet(uuid) to anon, authenticated;