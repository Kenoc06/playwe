-- AGREGAR PERSONAJES
-- Ejecutar en el SQL Editor de playwe-dev (o de playwe-prod cuando el contenido esté aprobado).
-- Cada valor de género, libro, ocupación, pueblo, época, relación y cualidad debe existir en las listas
-- cerradas. Si no existe, la base de datos rechaza el script con un error de "foreign key".
-- Si el nombre del personaje ya existe, se omite. Las cualidades son máximo 2.
-- Usa la forma oficial (Profeta, no Profetisa): la forma femenina se muestra sola según el género.

-- VER LAS LISTAS PERMITIDAS
-- select t.name as etiqueta, o.value, o.feminine_value
-- from public.character_tag_options o
-- join public.character_tags t on t.id = o.tag_id
-- order by t.display_order, o.display_order;

-- AGREGAR UN VALOR NUEVO A UNA LISTA (slugs: genero, libro, ocupacion, pueblo, epoca, relacion, cualidad)
-- insert into public.character_tag_options (tag_id, value, display_order, feminine_value)
-- select t.id, 'Valor nuevo',
--   (select coalesce(max(display_order), 0) + 1 from public.character_tag_options where tag_id = t.id),
--   null  -- o la forma femenina, por ejemplo 'Valora'
-- from public.character_tags t
-- where t.slug = 'ocupacion';

create or replace function public.seed_character(
  p_name text, p_info text, p_description text, p_refs text[], p_aliases text[],
  p_gender text, p_book text, p_jobs text[], p_peoples text[], p_epoch text,
  p_rel_type text, p_rel_detail text, p_qualities text[]
) returns void
language plpgsql
as $$
declare
  v_id uuid;
begin
  if coalesce(array_length(p_qualities, 1), 0) > 2 then
    raise exception 'Cualidad: máximo 2 valores por personaje (%)', p_name;
  end if;

  insert into public.characters (primary_name, name_info, description, scripture_references, status)
  values (p_name, p_info, p_description, p_refs, 'published')
  on conflict (primary_name) do nothing
  returning id into v_id;

  if v_id is null then
    return;
  end if;

  insert into public.character_aliases (character_id, alias, search_key, display_order)
  select v_id, a.alias,
    lower(regexp_replace(btrim(translate(a.alias, 'áéíóúüÁÉÍÓÚÜ', 'aeiouuaeiouu')), '\s+', ' ', 'g')),
    a.ord::smallint
  from unnest(p_aliases) with ordinality as a(alias, ord);

  insert into public.character_tag_values (character_id, tag_id, value, detail)
  select v_id, t.id, x.value, x.detail
  from (
    select 'genero'::text as slug, p_gender as value, null::text as detail
    union all select 'libro', p_book, null
    union all select 'epoca', p_epoch, null
    union all select 'ocupacion', unnest(p_jobs), null
    union all select 'pueblo', unnest(p_peoples), null
    union all select 'cualidad', unnest(p_qualities), null
    union all select 'relacion', p_rel_type, p_rel_detail where p_rel_type is not null
  ) x
  join public.character_tags t on t.slug = x.slug;
end;
$$;

-- Orden de los datos:
--   nombre, nombre_info (nombres alternativos o significado, o null), descripción,
--   array[referencias], array[nombres de búsqueda: solo nombres por los que alguien buscaría],
--   género, libro, array[ocupaciones], array[pueblos], época,
--   tipo de relación (o null), persona de la relación (o null), array[cualidades, máximo 2]
-- Este ejemplo (Abel) ya existe, así que no cambia nada.
select public.seed_character('Abel', 'Soplo; Vapor; Transitoriedad',
  'Segundo hijo de Adán y Eva. Fue pastor de ovejas y demostró fe en Jehová al ofrecerle lo mejor de su rebaño. Caín lo asesinó por envidia.',
  array['Génesis','Mateo','Hebreos'], array[]::text[],
  'Masculino', 'Génesis', array['Pastor','Mártir'], array['Familia humana primitiva'],
  'Desde la creación hasta el Diluvio', 'Hermano de', 'Caín', array['Fe','Justicia']);

drop function public.seed_character(text, text, text, text[], text[], text, text, text[], text[], text, text, text, text[]);

-- Comprobar
select count(*) as personajes from public.characters;