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

select public.seed_character('Abel', 'Soplo; Vapor; Transitoriedad',
  'Segundo hijo de Adán y Eva. Fue pastor de ovejas y demostró fe en Jehová al ofrecerle lo mejor de su rebaño. Caín lo asesinó por envidia.',
  array['Génesis','Mateo','Hebreos'], array[]::text[],
  'Masculino', 'Génesis', array['Pastor','Mártir'], array['Familia humana primitiva'],
  'Desde la creación hasta el Diluvio', 'Hermano de', 'Caín', array['Fe','Justicia']);

select public.seed_character('Enoc', null,
  'Séptimo hombre en la línea genealógica desde Adán. Anduvo con el Dios verdadero y anunció valientemente el juicio de Jehová contra los impíos de su época.',
  array['Génesis','Hebreos','Judas'], array[]::text[],
  'Masculino', 'Génesis', array['Profeta'], array['Familia humana primitiva'],
  'Desde la creación hasta el Diluvio', 'Padre de', 'Matusalén', array['Fe','Valor']);

select public.seed_character('Noé', 'Descanso; Consolación',
  'Hijo de Lamec y padre de Sem, Cam y Jafet. Fue un hombre justo que anduvo con Dios. Construyó el arca por mandato de Jehová y predicó justicia a sus contemporáneos antes del Diluvio.',
  array['Génesis','Hebreos','2 Pedro'], array[]::text[],
  'Masculino', 'Génesis', array['Constructor','Predicador'], array['Familia humana primitiva'],
  'Desde la creación hasta el Diluvio', 'Padre de', 'Sem, Cam y Jafet', array['Fe','Justicia']);

select public.seed_character('Abrahán', 'Abrán (Padre es alto [Ensalzado]); Abrahán (Padre de una muchedumbre [Multitud])',
  'Originario de Ur de los caldeos. Fue un hombre de extraordinaria fe que obedeció a Jehová, abandonó su tierra y recibió la promesa de convertirse en padre de una gran nación. Jehová lo llamó su amigo.',
  array['Génesis','Romanos','Hebreos'], array['Abrán'],
  'Masculino', 'Génesis', array['Patriarca','Profeta'], array['Hebreo'],
  'La época de los patriarcas', 'Esposo de', 'Sara', array['Fe','Hospitalidad']);

select public.seed_character('Sara', 'Sarai (posiblemente: Contenciosa); Sara (Princesa)',
  'Esposa de Abrahán y madre de Isaac. Originalmente llamada Sarai, demostró gran fe en Jehová y llegó a ser antepasada de reyes mediante la promesa divina.',
  array['Génesis','Isaías','Hebreos'], array['Sarai'],
  'Femenino', 'Génesis', array['Esposo','Padre'], array['Hebreo'],
  'La época de los patriarcas', 'Esposa de', 'Abrahán', array['Fe','Sumisión']);

select public.seed_character('Rebeca', 'Posiblemente: Vaca',
  'Hija de Betuel y esposa de Isaac. Fue madre de Esaú y Jacob. Se destacó por su hospitalidad, modestia y por demostrar fe y valor al aceptar dejar a su familia para casarse con Isaac.',
  array['Génesis','Romanos'], array[]::text[],
  'Femenino', 'Génesis', array['Esposo','Padre'], array['Arameo'],
  'La época de los patriarcas', 'Esposa de', 'Isaac', array['Fe','Valor']);

select public.seed_character('José (hijo de Jacob)', 'Josifías (Que Jah Añada [Aumente])',
  'Hijo de Jacob y Raquel. Fue vendido como esclavo por sus hermanos y llevado a Egipto, donde llegó a ser administrador de alimentos bajo el gobierno del faraón. Se destacó por mantener su integridad ante las tentaciones y las injusticias, y por perdonar a sus hermanos.',
  array['Génesis','Salmos','Hechos'], array['Josifías'],
  'Masculino', 'Génesis', array['Pastor','Esclavo','Administrador'], array['Hebreo'],
  'La época de los patriarcas', 'Hijo de', 'Jacob', array['Integridad','Autodominio']);

select public.seed_character('Job', 'Objeto de hostilidad',
  'Habitante de la tierra de Uz y pariente de Abrahán. Fue un hombre justo, íntegro y temeroso de Dios. Soportó graves pruebas sin abandonar su fidelidad a Jehová, quien finalmente lo bendijo.',
  array['Job','Ezequiel','Santiago'], array[]::text[],
  'Masculino', 'Job', array['Sacerdote','Patriarca'], array['Semita'],
  'La época de los patriarcas', 'Padre de', 'siete hijos y tres hijas', array['Integridad','Aguante']);

select public.seed_character('Míriam', 'Rebelión; Rebelde',
  'Hija de Amram y Jokébed, hermana mayor de Moisés y Aarón. Fue la primera mujer llamada profetisa en la Biblia y dirigió a las mujeres israelitas en cantos de celebración después de cruzar el mar Rojo.',
  array['Éxodo','Números','Miqueas'], array[]::text[],
  'Femenino', 'Éxodo', array['Profeta','Cantor'], array['Israelita','Levita'],
  'El éxodo y la época de los jueces', 'Hermana de', 'Moisés', array['Fe','Valor']);

select public.seed_character('Rahab', 'Ancha; Espaciosa',
  'Mujer de Jericó que protegió a los espías israelitas enviados por Josué. Demostró fe en Jehová y ayudó a salvar a su familia durante la conquista de Jericó.',
  array['Josué','Mateo','Hebreos'], array[]::text[],
  'Femenino', 'Josué', array['Prostituta','Adorador de Jehová'], array['Cananeo'],
  'El éxodo y la época de los jueces', 'Madre de', 'Boaz', array['Fe','Valor']);

select public.seed_character('Débora', 'Abeja',
  'Profetisa y jueza de Israel que transmitía las instrucciones de Jehová. Acompañó a Barac en la lucha contra los cananeos y participó en la composición de una canción de victoria.',
  array['Jueces','Hebreos'], array[]::text[],
  'Femenino', 'Jueces', array['Profeta','Juez'], array['Israelita'],
  'El éxodo y la época de los jueces', 'Esposa de', 'Lapidot', array['Valor','Sabiduría']);

select public.seed_character('Rut', 'Amistad',
  'Mujer moabita que dejó su tierra para acompañar a su suegra Noemí. Se hizo adoradora de Jehová y llegó a ser esposa de Boaz y antepasada de David y Jesús.',
  array['Rut','Mateo'], array[]::text[],
  'Femenino', 'Rut', array['Trabajador'], array['Moabita'],
  'El éxodo y la época de los jueces', 'Nuera de', 'Noemí', array['Amor','Lealtad']);

select public.seed_character('Ana (madre de Samuel)', 'Favor; Gracia',
  'Esposa de Elqaná y madre de Samuel. Después de orar fervientemente por un hijo, cumplió su promesa de dedicarlo al servicio de Jehová en el tabernáculo.',
  array['1 Samuel','Lucas'], array[]::text[],
  'Femenino', '1 Samuel', array['Padre','Adorador de Jehová'], array['Israelita'],
  'El éxodo y la época de los jueces', 'Madre de', 'Samuel', array['Humildad','Fe']);

select public.seed_character('Samuel', 'Nombre de Dios',
  'Hijo de Ana y Elqaná. Sirvió a Jehová desde niño y llegó a ser un destacado profeta y juez de Israel. Se distinguió por su fidelidad y conducta íntegra durante toda su vida.',
  array['1 Samuel','Hechos','Hebreos'], array[]::text[],
  'Masculino', '1 Samuel', array['Profeta','Juez'], array['Israelita','Levita'],
  'El éxodo y la época de los jueces', 'Hijo de', 'Ana', array['Obediencia','Integridad']);

select public.seed_character('Jonatán', 'Jehová Ha Dado',
  'Hijo del rey Saúl y destacado guerrero israelita. Fue el heredero natural al trono, pero aceptó con humildad que Jehová había elegido a David como futuro rey. Se distinguió por su valentía y amistad leal.',
  array['1 Samuel','2 Samuel','1 Crónicas'], array[]::text[],
  'Masculino', '1 Samuel', array['Príncipe','Guerrero','Comandante militar'], array['Israelita','Benjamita'],
  'La época de los reyes y los profetas', 'Amigo de', 'David', array['Valor','Lealtad']);

select public.seed_character('David', 'Amado; Amado de Jah',
  'Hijo menor de Jesé y segundo rey de Israel. Fue pastor, derrotó a Goliat, compuso numerosos salmos y estableció Jerusalén como capital de su reino. Jehová hizo un pacto con él respecto a un reino duradero.',
  array['1 Samuel','2 Samuel','1 Crónicas'], array[]::text[],
  'Masculino', '1 Samuel', array['Pastor','Músico','Soldado','Profeta','Rey'], array['Israelita','Judío'],
  'La época de los reyes y los profetas', 'Hijo de', 'Jesé', array['Fe','Valor']);

select public.seed_character('Abigail', 'Mi Padre Se Ha Regocijado',
  'Fue esposa de Nabal y posteriormente de David. Se destacó por su sensatez y discreción al intervenir para evitar que David derramara sangre inocente después de que Nabal lo tratara con desprecio.',
  array['1 Samuel','2 Samuel'], array[]::text[],
  'Femenino', '1 Samuel', array['Consejero','Protector'], array['Israelita'],
  'La época de los reyes y los profetas', 'Esposa de', 'David', array['Prudencia','Sabiduría']);

select public.seed_character('Elías', 'Mi Dios Es Jehová',
  'Profeta de Jehová durante los reinados de Acab y Ocozías. Defendió la adoración verdadera frente al culto a Baal y desafió a sus profetas en el monte Carmelo para demostrar quién era el Dios verdadero.',
  array['1 Reyes','2 Reyes','Malaquías'], array[]::text[],
  'Masculino', '1 Reyes', array['Profeta','Defensor de la adoración verdadera'], array['Israelita'],
  'La época de los reyes y los profetas', 'Sucesor de', 'Eliseo', array['Fe','Valor']);

select public.seed_character('Jonás', 'Paloma',
  'Profeta de Jehová, originario de Gat-héfer. Fue enviado a predicar a Nínive. Aunque inicialmente intentó huir de su asignación, aceptó la corrección divina y finalmente cumplió su misión.',
  array['2 Reyes','Jonás','Mateo'], array[]::text[],
  'Masculino', '2 Reyes', array['Profeta','Escritor bíblico'], array['Israelita'],
  'La época de los reyes y los profetas', 'Hijo de', 'Amitai', array['Humildad','Valor']);

select public.seed_character('Ester', 'Hadassá (Mirto)',
  'Joven judía huérfana que llegó a ser reina del Imperio persa. Arriesgó su vida al presentarse ante el rey Asuero para interceder por su pueblo y evitar el exterminio de los judíos.',
  array['Ester'], array['Hadassá'],
  'Femenino', 'Ester', array['Rey'], array['Judío','Benjamita'],
  'La época de los reyes y los profetas', 'Prima de', 'Mardoqueo', array['Valor','Sabiduría']);

select public.seed_character('María (madre de Jesús)', 'Míriam (forma hebrea del nombre)',
  'Descendiente del rey David y madre de Jesús. Fue escogida por Jehová para dar a luz al Mesías. Demostró humildad, fe y disposición para cumplir la voluntad de Dios.',
  array['Mateo','Lucas','Juan'], array[]::text[],
  'Femenino', 'Mateo', array['Padre','Discípulo'], array['Judío','Israelita'],
  'El primer siglo', 'Madre de', 'Jesús', array['Fe','Humildad']);

select public.seed_character('José (esposo de María)', 'Que Jah Añada',
  'Carpintero de Nazaret y padre adoptivo de Jesús. Fue un hombre justo que obedeció las instrucciones de Jehová, protegió a su familia y crió a Jesús.',
  array['Mateo','Lucas','Juan'], array[]::text[],
  'Masculino', 'Mateo', array['Carpintero','Cabeza de familia'], array['Judío','Israelita'],
  'El primer siglo', 'Esposo de', 'María', array['Obediencia','Justicia']);

select public.seed_character('Marta', 'Señora; Dueña',
  'Mujer de Betania, hermana de María y Lázaro. Recibió a Jesús en su hogar y demostró fe en él al reconocerlo como el Cristo, el Hijo de Dios.',
  array['Lucas','Juan'], array[]::text[],
  'Femenino', 'Lucas', array['Anfitrión','Discípulo'], array['Judío'],
  'El primer siglo', 'Hermana de', 'Lázaro', array['Hospitalidad','Fe']);

select public.seed_character('María Magdalena', 'María de Magdala',
  'Fiel seguidora de Jesús, quien la liberó de siete demonios. Lo acompañó durante su ministerio, lo apoyó y fue una de las primeras personas que lo vio después de su resurrección.',
  array['Lucas','Mateo','Juan'], array['María de Magdala'],
  'Femenino', 'Lucas', array['Discípulo','Evangelizador'], array['Judío'],
  'El primer siglo', 'Discípula de', 'Jesús', array['Lealtad','Amor']);