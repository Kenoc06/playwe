# Scripts de contenido (hasta tener el panel administrativo)

Plantillas en `supabase/seed/templates/`:

1. `01_add_words.sql`: agregar palabras (la dificultad se calcula por la longitud).
2. `02_assign_daily_word.sql`: asignar la palabra del día, incluso de fechas futuras.
3. `03_add_characters.sql`: agregar personajes y valores nuevos a las listas cerradas.
4. `04_assign_daily_character.sql`: asignar el personaje del día, incluso de fechas futuras.

Reglas:

- Se ejecutan en el SQL Editor de Supabase. Primero en `playwe-dev`; en `playwe-prod` solo contenido aprobado.
- No cambies la palabra ni el personaje de hoy o de fechas pasadas.
- Todo es idempotente: repetir un script no duplica datos.
- Estos scripts se reemplazan por el panel administrativo en la Fase 7.
