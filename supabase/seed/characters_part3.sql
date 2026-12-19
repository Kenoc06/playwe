-- Personajes parte 3 (32 personajes). Idempotente: si un personaje ya existe, se omite.
-- Ejecutar primero en playwe-dev; en playwe-prod solo después de revisar.

-- 1) Valores nuevos en las listas cerradas
insert into public.character_tag_options (tag_id, value, display_order)
select t.id, v.value,
  ((select coalesce(max(o.display_order), 0) from public.character_tag_options o where o.tag_id = t.id) + v.ord)::smallint
from public.character_tags t
join (values
  ('ocupacion', 'Asesino', 1),
  ('ocupacion', 'Bautizador', 2),
  ('ocupacion', 'Mesías', 3),
  ('ocupacion', 'Hijo de Dios', 4),
  ('ocupacion', 'Maestro', 5),
  ('ocupacion', 'Recaudador de impuestos', 6),
  ('ocupacion', 'Tesorero', 7),
  ('ocupacion', 'Amigo de Jesús', 8),
  ('ocupacion', 'Centurión', 9),
  ('ocupacion', 'Oficial del ejército romano', 10),
  ('pueblo', 'Quenizita', 1),
  ('pueblo', 'Neftalita', 2),
  ('pueblo', 'Idumeo', 3),
  ('cualidad', 'Desobediencia', 1),
  ('cualidad', 'Deseo de independencia', 2),
  ('cualidad', 'Celos', 3),
  ('cualidad', 'Ira', 4),
  ('cualidad', 'Idolatría', 5),
  ('cualidad', 'Temor al hombre', 6),
  ('cualidad', 'Entusiasmo', 7),
  ('cualidad', 'Codicia', 8),
  ('cualidad', 'Traición', 9),
  ('cualidad', 'Amistad', 10)
) as v(slug, value, ord) on v.slug = t.slug
on conflict do nothing;

-- 2) Función auxiliar (se elimina al final)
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

-- 3) Personajes
select public.seed_character('Adán', 'Hombre Terrestre; Humanidad',
  'Primer hombre creado por Jehová a su imagen. Vivió en el jardín de Edén, recibió la responsabilidad de cuidarlo y llegó a ser padre de la familia humana. Desobedeció a Dios y transmitió el pecado y la muerte a sus descendientes.',
  array['Génesis','Romanos','1 Corintios'], array[]::text[],
  'Masculino', 'Génesis', array['Agricultor','Cabeza de familia'], array['Familia humana primitiva'],
  'Desde la creación hasta el Diluvio', 'Esposo de', 'Eva', array['Responsabilidad','Desobediencia']);

select public.seed_character('Eva', 'Una Viviente',
  'Primera mujer creada por Jehová a partir de una costilla de Adán. Fue engañada por la serpiente y desobedeció el mandato de Dios. Llegó a ser madre de todos los seres humanos.',
  array['Génesis','2 Corintios','1 Timoteo'], array[]::text[],
  'Femenino', 'Génesis', array['Esposo','Padre'], array['Familia humana primitiva'],
  'Desde la creación hasta el Diluvio', 'Esposa de', 'Adán', array['Deseo de independencia','Desobediencia']);

select public.seed_character('Caín', 'Algo Producido',
  'Primer hijo de Adán y Eva. Se dedicó a cultivar el suelo, pero permitió que los celos y la ira lo dominaran hasta asesinar a su hermano Abel. Jehová lo condenó a vivir como fugitivo.',
  array['Génesis','Hebreos','1 Juan'], array[]::text[],
  'Masculino', 'Génesis', array['Agricultor','Asesino'], array['Familia humana primitiva'],
  'Desde la creación hasta el Diluvio', 'Hermano de', 'Abel', array['Celos','Ira']);

select public.seed_character('Isaac (hijo de Abrahán)', 'Risa',
  'Único hijo de Abrahán y Sara. Fue heredero de las promesas que Jehová hizo a su padre y demostró fe y obediencia cuando permitió que Abrahán lo ofreciera como sacrificio. Fue padre de Esaú y Jacob.',
  array['Génesis','Romanos','Hebreos'], array[]::text[],
  'Masculino', 'Génesis', array['Patriarca','Pastor'], array['Hebreo','Israelita'],
  'La época de los patriarcas', 'Hijo de', 'Abrahán y Sara', array['Fe','Obediencia']);

select public.seed_character('Jokébed', 'Posiblemente: Jehová Es Gloria',
  'Hija de Leví y esposa de Amram. Desobedeció el decreto de Faraón que ordenaba matar a los niños hebreos y protegió a Moisés cuando era un bebé. Enseñó a sus hijos los principios de la adoración verdadera.',
  array['Éxodo','Números','Hebreos'], array[]::text[],
  'Femenino', 'Éxodo', array['Padre','Protector'], array['Israelita','Levita'],
  'El éxodo y la época de los jueces', 'Madre de', 'Moisés, Aarón y Míriam', array['Fe','Valor']);

select public.seed_character('Caleb', 'Perro',
  'Hijo de Jefuné y representante de la tribu de Judá. Fue uno de los doce espías enviados a Canaán y, junto con Josué, animó al pueblo a confiar en Jehová. Por su fe, recibió la promesa de entrar en la Tierra Prometida.',
  array['Números','Josué','Jueces'], array[]::text[],
  'Masculino', 'Números', array['Espía','Cabeza de tribu'], array['Israelita','Judío','Quenizita'],
  'El éxodo y la época de los jueces', 'Hijo de', 'Jefuné', array['Fe','Valor']);

select public.seed_character('Barac', 'Relámpago',
  'Hijo de Abinoam, de la ciudad de Quedes, en el territorio de Neftalí. Jehová lo utilizó para dirigir a Israel contra el ejército cananeo de Sísara. Con la ayuda de Débora, obtuvo una victoria decisiva.',
  array['Jueces','1 Samuel','Hebreos'], array[]::text[],
  'Masculino', 'Jueces', array['Líder','Comandante militar'], array['Israelita','Neftalita'],
  'El éxodo y la época de los jueces', 'Aliado de', 'Débora', array['Fe','Valor']);

select public.seed_character('Jefté', 'Que Dios Abra; Dios Ha Abierto',
  'Juez de Israel de la tribu de Manasés. Aunque sus medio hermanos lo expulsaron de su hogar, llegó a ser caudillo de Galaad y Jehová lo utilizó para liberar a Israel de los ammonitas.',
  array['Jueces','1 Samuel','Hebreos'], array[]::text[],
  'Masculino', 'Jueces', array['Juez','Líder','Guerrero'], array['Israelita','Manasita'],
  'El éxodo y la época de los jueces', 'Hijo de', 'Galaad', array['Fe','Valor']);

select public.seed_character('Acab', 'Hermano del Padre',
  'Hijo de Omrí y rey del reino de diez tribus de Israel. Se casó con Jezabel y promovió la adoración a Baal. Permitió la injusticia contra Nabot y se opuso repetidamente a los mensajes de los profetas de Jehová.',
  array['1 Reyes','2 Reyes','2 Crónicas'], array[]::text[],
  'Masculino', '1 Reyes', array['Rey'], array['Israelita'],
  'La época de los reyes y los profetas', 'Esposo de', 'Jezabel', array['Idolatría','Desobediencia']);

select public.seed_character('Jehoiadá', 'Que Jehová Sepa',
  'Sumo sacerdote durante los reinados de Jehoram, Ocozías, Atalía y Jehoás. Protegió al pequeño Jehoás de Atalía, lo ayudó a llegar al trono y dirigió la restauración de la adoración verdadera.',
  array['2 Reyes','2 Crónicas'], array[]::text[],
  'Masculino', '2 Reyes', array['Sumo sacerdote','Consejero'], array['Israelita','Levita'],
  'La época de los reyes y los profetas', 'Esposo de', 'Jehoseba', array['Valor','Lealtad']);

select public.seed_character('Misael', '¿Quién Es Como Dios?; Mesac (nombre babilonio)',
  'Joven judío llevado cautivo a Babilonia junto con Daniel y otros compañeros. Recibió el nombre babilonio de Mesac y se negó a abandonar su fidelidad a Jehová, incluso ante la amenaza de muerte en el horno ardiente.',
  array['Daniel'], array['Mesac'],
  'Masculino', 'Daniel', array['Oficial de la corte','Adorador de Jehová'], array['Judío','Israelita'],
  'La época de los reyes y los profetas', 'Compañero de', 'Daniel', array['Fe','Integridad']);

select public.seed_character('Azarías', 'Jehová Ha Ayudado; Abednego (nombre babilonio)',
  'Joven judío llevado cautivo a Babilonia. Recibió el nombre babilonio de Abednego y, junto con Sadrac y Mesac, se negó a adorar la imagen de oro de Nabucodonosor, confiando en que Jehová podía salvarlo.',
  array['Daniel'], array['Abednego'],
  'Masculino', 'Daniel', array['Oficial de la corte','Adorador de Jehová'], array['Judío','Israelita'],
  'La época de los reyes y los profetas', 'Compañero de', 'Daniel', array['Fe','Integridad']);

select public.seed_character('Elisabet', 'Mi Dios Es Abundancia; Dios de Abundancia',
  'Mujer de la familia sacerdotal de Aarón y esposa del sacerdote Zacarías. Aunque era de edad avanzada y no había tenido hijos, Jehová le concedió ser madre de Juan el Bautista. Reconoció por espíritu santo que María sería la madre del Señor.',
  array['Lucas'], array[]::text[],
  'Femenino', 'Lucas', array['Esposo','Padre'], array['Israelita','Levita'],
  'El primer siglo', 'Esposa de', 'Zacarías', array['Fe','Obediencia']);

select public.seed_character('Zacarías (padre de Juan el Bautista)', 'Jehová Ha Recordado',
  'Sacerdote de la división de Abías y esposo de Elisabet. El ángel Gabriel le anunció que tendría un hijo llamado Juan. Después de recuperar el habla, profetizó sobre la misión de su hijo y la llegada del Mesías.',
  array['Lucas'], array[]::text[],
  'Masculino', 'Lucas', array['Sacerdote','Profeta'], array['Israelita','Levita'],
  'El primer siglo', 'Padre de', 'Juan el Bautista', array['Fe','Devoción']);

select public.seed_character('Juan (el Bautista)', 'Jehová Ha Mostrado Favor; Jehová Ha Sido Benévolo',
  'Hijo de Zacarías y Elisabet. Fue enviado para preparar el camino del Mesías, predicó el arrepentimiento y bautizó a quienes se arrepentían. Reprendió con valor a Herodes Antipas y murió ejecutado por orden de este.',
  array['Lucas','Mateo','Juan'], array['Juan el Bautista'],
  'Masculino', 'Lucas', array['Profeta','Predicador','Bautizador','Nazareo'], array['Israelita','Levita'],
  'El primer siglo', 'Hijo de', 'Zacarías y Elisabet', array['Valor','Humildad']);

select public.seed_character('Herodes Antipas', 'Nombre de origen griego',
  'Hijo de Herodes el Grande y gobernante de Galilea y Perea durante el ministerio de Jesús. Mandó encarcelar y ejecutar a Juan el Bautista y más tarde se burló de Jesús cuando Pilato se lo envió.',
  array['Mateo','Marcos','Lucas'], array[]::text[],
  'Masculino', 'Mateo', array['Gobernante'], array['Idumeo','Edomita'],
  'El primer siglo', 'Hijo de', 'Herodes el Grande', array['Orgullo','Temor al hombre']);

select public.seed_character('Jesús', 'Jesúa; Jehosúa (Jehová Es Salvación); Cristo (Ungido); Mesías (Ungido)',
  'Hijo unigénito de Dios, nacido de la virgen María. Enseñó acerca del Reino de Dios, realizó milagros, dio su vida como rescate por la humanidad y fue resucitado por Jehová.',
  array['Mateo','Marcos','Lucas'], array['Cristo','Mesías'],
  'Masculino', 'Mateo', array['Mesías','Hijo de Dios','Maestro','Profeta','Predicador'], array['Judío','Israelita'],
  'El primer siglo', 'Hijo de', 'Jehová', array['Amor','Humildad']);

select public.seed_character('Andrés', 'Posiblemente: Varonil',
  'Pescador de Betsaida y hermano de Simón Pedro. Fue uno de los primeros discípulos de Jesús y, al reconocerlo como el Mesías, llevó a su hermano a conocerlo.',
  array['Mateo','Marcos','Juan'], array[]::text[],
  'Masculino', 'Mateo', array['Pescador','Apóstol','Evangelizador'], array['Judío','Israelita'],
  'El primer siglo', 'Hermano de', 'Pedro', array['Fe','Entusiasmo']);

select public.seed_character('Felipe', 'Aficionado a los Caballos; Amante de los Caballos',
  'Uno de los doce apóstoles de Jesús, originario de Betsaida. Cuando reconoció a Jesús como el Mesías, buscó a Natanael y lo invitó a conocerlo.',
  array['Mateo','Juan','Hechos'], array[]::text[],
  'Masculino', 'Mateo', array['Apóstol','Evangelizador'], array['Judío','Israelita'],
  'El primer siglo', 'Amigo de', 'Natanael (Bartolomé)', array['Fe','Entusiasmo']);

select public.seed_character('Santiago (hijo de Zebedeo)', 'Santiago el Mayor',
  'Hijo de Zebedeo y hermano del apóstol Juan. Fue uno de los tres discípulos más cercanos a Jesús y estuvo presente en momentos importantes de su ministerio. Fue ejecutado por orden de Herodes Agripa I.',
  array['Mateo','Marcos','Hechos'], array['Santiago el Mayor'],
  'Masculino', 'Mateo', array['Pescador','Apóstol'], array['Judío','Israelita'],
  'El primer siglo', 'Hermano de', 'Juan', array['Fe','Valor']);

select public.seed_character('Juan (apóstol)', 'Hijo del Trueno; Juan el Evangelista',
  'Hijo de Zebedeo y hermano de Santiago. Fue uno de los apóstoles más cercanos a Jesús y escribió el Evangelio de Juan, tres cartas bíblicas y Revelación.',
  array['Mateo','Juan','Revelación'], array['Juan el Evangelista'],
  'Masculino', 'Mateo', array['Pescador','Apóstol','Evangelizador','Escritor bíblico'], array['Judío','Israelita'],
  'El primer siglo', 'Hermano de', 'Santiago, hijo de Zebedeo', array['Amor','Lealtad']);

select public.seed_character('Mateo', 'Leví; Mateo (Don de Jehová)',
  'Recaudador de impuestos que trabajaba en Capernaúm. Jesús lo llamó para que fuera su discípulo y apóstol. Escribió el Evangelio que lleva su nombre.',
  array['Mateo','Marcos','Lucas'], array[]::text[],
  'Masculino', 'Mateo', array['Recaudador de impuestos','Apóstol','Escritor bíblico'], array['Judío','Israelita'],
  'El primer siglo', 'Compañero de', 'Jesús', array['Fe','Generosidad']);

select public.seed_character('Bartolomé', 'Hijo de Tolmai',
  'Uno de los doce apóstoles de Jesús. Generalmente se le identifica con Natanael, a quien Felipe llevó a Jesús y de quien Jesús dijo que era un israelita sin engaño.',
  array['Mateo','Juan','Hechos'], array['Natanael'],
  'Masculino', 'Mateo', array['Apóstol'], array['Judío','Israelita'],
  'El primer siglo', 'Compañero de', 'Felipe', array['Fe','Sinceridad']);

select public.seed_character('Tomás', 'Dídimo (Gemelo)',
  'Uno de los doce apóstoles de Jesús. Expresó dudas sobre la resurrección hasta que vio a Jesús resucitado; entonces reconoció con convicción que Jesús era su Señor y su Dios.',
  array['Mateo','Juan','Hechos'], array['Dídimo'],
  'Masculino', 'Mateo', array['Apóstol'], array['Judío','Israelita'],
  'El primer siglo', 'Compañero de', 'Jesús', array['Sinceridad','Fe']);

select public.seed_character('Santiago (hijo de Alfeo)', 'Santiago el Menor',
  'Uno de los doce apóstoles de Jesús. Se le distingue de Santiago, hijo de Zebedeo, por ser hijo de Alfeo. La Biblia ofrece pocos detalles sobre su vida y ministerio.',
  array['Mateo','Marcos','Hechos'], array['Santiago el Menor'],
  'Masculino', 'Mateo', array['Apóstol'], array['Judío','Israelita'],
  'El primer siglo', 'Hijo de', 'Alfeo', array['Fe','Fidelidad']);

select public.seed_character('Judas Iscariote', 'Judas de Keriot',
  'Uno de los doce apóstoles de Jesús y encargado de la caja común. Se volvió ladrón y traicionó a Jesús por treinta piezas de plata, entregándolo a sus enemigos.',
  array['Mateo','Juan','Hechos'], array[]::text[],
  'Masculino', 'Mateo', array['Apóstol','Tesorero'], array['Judío','Israelita'],
  'El primer siglo', 'Compañero de', 'Jesús', array['Codicia','Traición']);

select public.seed_character('Tadeo', 'Judas (hijo de Santiago); Lebeo',
  'Uno de los doce apóstoles de Jesús. En las listas apostólicas aparece también con el nombre de Lebeo o Judas, hijo de Santiago. En cierta ocasión le preguntó a Jesús por qué se manifestaría a sus discípulos y no al mundo.',
  array['Mateo','Marcos','Juan'], array['Lebeo'],
  'Masculino', 'Mateo', array['Apóstol'], array['Judío','Israelita'],
  'El primer siglo', 'Compañero de', 'Jesús', array['Fe','Lealtad']);

select public.seed_character('Simón (el cananita)', 'Simón el Zelote',
  'Uno de los doce apóstoles de Jesús. Se le llama el Cananita y también el Zelote para distinguirlo de Simón Pedro.',
  array['Mateo','Marcos','Hechos'], array['Simón el Zelote'],
  'Masculino', 'Mateo', array['Apóstol'], array['Judío','Israelita'],
  'El primer siglo', 'Compañero de', 'Jesús', array['Fe','Lealtad']);

select public.seed_character('Lázaro (de Betania)', 'Dios Ha Ayudado',
  'Habitante de Betania y hermano de Marta y María. Jesús lo amaba y lo resucitó después de que llevaba cuatro días muerto, demostrando su poder sobre la muerte.',
  array['Lucas','Juan'], array[]::text[],
  'Masculino', 'Juan', array['Discípulo','Amigo de Jesús'], array['Judío','Israelita'],
  'El primer siglo', 'Hermano de', 'Marta y María', array['Fe','Amistad']);

select public.seed_character('María (hermana de Lázaro)', 'María de Betania',
  'Habitante de Betania y hermana de Lázaro y Marta. Escuchaba atentamente las enseñanzas de Jesús y ungió sus pies con aceite perfumado, demostrando su profundo aprecio por él.',
  array['Lucas','Juan'], array['María de Betania'],
  'Femenino', 'Lucas', array['Discípulo','Adorador de Jehová'], array['Judío','Israelita'],
  'El primer siglo', 'Hermana de', 'Lázaro y Marta', array['Fe','Devoción']);

select public.seed_character('Cornelio', 'Posiblemente: Del cuerno',
  'Centurión romano de Cesarea, hombre devoto que temía a Dios y hacía muchas dádivas a los necesitados. Fue el primer gentil incircunciso que recibió el espíritu santo y llegó a ser cristiano junto con su familia y amigos.',
  array['Hechos'], array[]::text[],
  'Masculino', 'Hechos', array['Centurión','Oficial del ejército romano'], array['Romano','Gentil'],
  'El primer siglo', 'Pariente de', 'Sus parientes y amigos íntimos', array['Fe','Generosidad']);

-- 4) Limpieza y comprobación
drop function public.seed_character(text, text, text, text[], text[], text, text, text[], text[], text, text, text, text[]);

select
  (select count(*) from public.characters) as personajes,
  (select count(*) from public.character_aliases) as nombres_de_busqueda,
  (select count(*) from public.character_tag_options) as opciones;