-- Fase 7D: guardado atómico del tablero de un crucigrama, permisos del panel e historial.
-- Se puede ejecutar más de una vez sin problema.

-- Crea el crucigrama (borrador, sin fecha) o actualiza uno que todavía no tiene fecha,
-- y reemplaza sus entradas en la misma transacción. Solo la ejecuta el servidor.
create or replace function public.admin_save_crossword(
  p_id uuid,
  p_width smallint,
  p_height smallint,
  p_rows jsonb,        -- ["ABC#", ...]
  p_entries jsonb,     -- [{ word_id, orientation, row, column, length, number }]
  p_generation text    -- 'generated' | 'edited'
) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_date date;
begin
  if p_generation not in ('generated', 'edited') then
    raise exception 'Origen del tablero no válido: %', p_generation;
  end if;

  if p_id is null then
    insert into public.crosswords (grid_width, grid_height, grid_data, generation_status, status)
    values (p_width, p_height, jsonb_build_object('rows', p_rows), p_generation, 'draft')
    returning id into v_id;
  else
    select challenge_date into v_date from public.crosswords where id = p_id for update;
    if not found then
      raise exception 'El crucigrama ya no existe' using errcode = 'P0002';
    end if;
    if v_date is not null then
      raise exception 'El crucigrama tiene fecha asignada: quita la asignación antes de cambiar su tablero'
        using errcode = 'P0001';
    end if;

    update public.crosswords
       set grid_width = p_width,
           grid_height = p_height,
           grid_data = jsonb_build_object('rows', p_rows),
           generation_status = p_generation,
           status = 'draft'
     where id = p_id
    returning id into v_id;

    delete from public.crossword_entries where crossword_id = v_id;
  end if;

  insert into public.crossword_entries
    (crossword_id, crossword_word_id, orientation, start_row, start_column, answer_length, clue_number)
  select v_id, x.word_id, x.orientation, x.row, x.column, x.length, x.number
    from jsonb_to_recordset(p_entries)
      as x(word_id uuid, orientation text, row smallint, "column" smallint, length smallint, number smallint);

  return v_id;
end;
$$;

revoke all on function public.admin_save_crossword(uuid, smallint, smallint, jsonb, jsonb, text)
  from public, anon, authenticated;
grant execute on function public.admin_save_crossword(uuid, smallint, smallint, jsonb, jsonb, text)
  to service_role;

-- Permisos del panel (solo el servidor usa service_role)
grant select, insert, update, delete on public.crossword_words to service_role;
grant select, insert, update, delete on public.crosswords to service_role;
grant select, insert, update, delete on public.crossword_entries to service_role;

-- Historial de cambios (crossword_entries no se audita: se regenera junto con su crucigrama)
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
      and c.relname in ('crossword_words', 'crosswords')
  loop
    execute format('drop trigger %I on public.%I', t.tgname, t.table_name);
  end loop;
end $$;

create trigger crossword_words_audit
  after insert or update or delete on public.crossword_words
  for each row execute function public.log_admin_change();

create trigger crosswords_audit
  after insert or update or delete on public.crosswords
  for each row execute function public.log_admin_change();