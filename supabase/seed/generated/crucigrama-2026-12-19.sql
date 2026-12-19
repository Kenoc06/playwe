-- Crucigrama del 2026-12-19 (generado con npm run crossword:generate)
do $$
declare
  v_crossword_id uuid;
begin
  if exists (select 1 from public.crosswords where challenge_date = date '2026-12-19') then
    raise exception 'Ya existe un crucigrama para 2026-12-19';
  end if;

  insert into public.crossword_words (word, clue, biblical_reference, status)
  values
    ('NETINEOS', 'Ministros no israelitas del templo', 'Esdras 7:24', 'published'),
    ('AMABLE', 'Apacible', '2 Timoteo 2:24', 'published'),
    ('ABNER', 'Hizo a Is-bóset rey rival de David', '2 Samuel 2:8-10', 'published'),
    ('BALAAM', 'Se le apareció un ángel', 'Números 22:31-35', 'published'),
    ('NEMROD', 'El primer poderoso cazador', 'Génesis 10:8, 9', 'published'),
    ('CISTERNAS', 'Depósitos subterráneos de agua', 'Génesis 37:20', 'published'),
    ('LEOPARDO', 'Animal', 'Isaías 11:6', 'published')
  on conflict (word, clue) do nothing;

  insert into public.crosswords (challenge_date, grid_width, grid_height, grid_data, generation_status, status)
  values (date '2026-12-19', 13, 8, '{"rows":["####CISTERNAS","##########E##","###ABNER##T##","###M#E####I##","BALAAM####N##","###B#R####E##","###LEOPARDO##","###E#D####S##"]}'::jsonb, 'generated', 'published')
  returning id into v_crossword_id;

  insert into public.crossword_entries
    (crossword_id, crossword_word_id, orientation, start_row, start_column, answer_length, clue_number)
  select v_crossword_id, w.id, v.orientation, v.start_row, v.start_column, v.answer_length, v.clue_number
  from (values
    ('CISTERNAS', 'Depósitos subterráneos de agua', 'across', 0, 4, 9, 1),
    ('ABNER', 'Hizo a Is-bóset rey rival de David', 'across', 2, 3, 5, 3),
    ('BALAAM', 'Se le apareció un ángel', 'across', 4, 0, 6, 5),
    ('LEOPARDO', 'Animal', 'across', 6, 3, 8, 6),
    ('NETINEOS', 'Ministros no israelitas del templo', 'down', 0, 10, 8, 2),
    ('AMABLE', 'Apacible', 'down', 2, 3, 6, 3),
    ('NEMROD', 'El primer poderoso cazador', 'down', 2, 5, 6, 4)
  ) as v(word, clue, orientation, start_row, start_column, answer_length, clue_number)
  join public.crossword_words w on w.word = v.word and w.clue = v.clue;

  if (select count(*) from public.crossword_entries where crossword_id = v_crossword_id) <> 7 then
    raise exception 'No se insertaron todas las entradas del crucigrama';
  end if;
end $$;
