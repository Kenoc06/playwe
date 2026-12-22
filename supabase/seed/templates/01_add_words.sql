-- AGREGAR PALABRAS
-- Ejecutar en el SQL Editor de playwe-dev (o de playwe-prod cuando el contenido esté aprobado).
-- Reglas: MAYÚSCULAS, sin tildes, solo A-Z y Ñ, de 3 a 12 letras.
-- La dificultad se calcula sola por la longitud: 1-6 Facil, 7-9 Media, 10-12 Dificil.
-- Si una palabra ya existe, se omite sin dar error.
-- Este ejemplo usa una palabra que ya existe, así que no cambia nada.

insert into public.words (word, hint, meaning, category, difficulty, status)
select v.word, v.hint, v.meaning, v.category,
  case
    when char_length(v.word) <= 6 then 'Facil'
    when char_length(v.word) <= 9 then 'Media'
    else 'Dificil'
  end,
  'reviewed'
from (values
  ('ALABASTRO', 'Recipiente para guardar perfume',
   'Pequeño recipiente de perfume hecho originalmente de una piedra que había cerca de Alabastrón (Egipto). Solía tener un cuello estrecho que podía sellarse para evitar que el valioso perfume se saliera (Mr 14:3).',
   'OBJETO')
  -- , ('OTRAPALABRA', 'pista', 'significado', 'CATEGORIA')
) as v(word, hint, meaning, category)
on conflict (word) do nothing;

-- Comprobar las últimas palabras agregadas
select word, difficulty, category, created_at
from public.words order by created_at desc limit 10;

-- Palabras que todavía no tienen fecha asignada
select w.word
from public.words w
left join public.daily_words d on d.word_id = w.id
where d.id is null and w.is_active
order by w.word;

-- Corregir la pista o el significado de una palabra existente
-- update public.words set hint = 'nueva pista', meaning = 'nuevo significado' where word = 'ALABASTRO';