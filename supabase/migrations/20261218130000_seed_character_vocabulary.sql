-- Género
insert into public.character_tag_options (tag_id, value, display_order)
select t.id, v.value, v.ord::smallint
from public.character_tags t,
  unnest(array['Masculino', 'Femenino']) with ordinality as v(value, ord)
where t.slug = 'genero';

-- Libro de primera aparición (66 libros)
insert into public.character_tag_options (tag_id, value, display_order)
select t.id, v.value, v.ord::smallint
from public.character_tags t,
  unnest(array[
    'Génesis', 'Éxodo', 'Levítico', 'Números', 'Deuteronomio', 'Josué', 'Jueces', 'Rut',
    '1 Samuel', '2 Samuel', '1 Reyes', '2 Reyes', '1 Crónicas', '2 Crónicas', 'Esdras',
    'Nehemías', 'Ester', 'Job', 'Salmos', 'Proverbios', 'Eclesiastés', 'El Cantar de los Cantares',
    'Isaías', 'Jeremías', 'Lamentaciones', 'Ezequiel', 'Daniel', 'Oseas', 'Joel', 'Amós',
    'Abdías', 'Jonás', 'Miqueas', 'Nahúm', 'Habacuc', 'Sofonías', 'Ageo', 'Zacarías', 'Malaquías',
    'Mateo', 'Marcos', 'Lucas', 'Juan', 'Hechos', 'Romanos', '1 Corintios', '2 Corintios',
    'Gálatas', 'Efesios', 'Filipenses', 'Colosenses', '1 Tesalonicenses', '2 Tesalonicenses',
    '1 Timoteo', '2 Timoteo', 'Tito', 'Filemón', 'Hebreos', 'Santiago', '1 Pedro', '2 Pedro',
    '1 Juan', '2 Juan', '3 Juan', 'Judas', 'Apocalipsis'
  ]) with ordinality as v(value, ord)
where t.slug = 'libro';

-- Ocupación
insert into public.character_tag_options (tag_id, value, display_order)
select t.id, v.value, v.ord::smallint
from public.character_tags t,
  unnest(array[
    'Administrador', 'Adorador de Jehová', 'Agricultor', 'Anfitrión', 'Apóstol', 'Artesano',
    'Cabeza de familia', 'Cabeza de tribu', 'Cantor', 'Carpintero', 'Cazador',
    'Colaborador de Pablo', 'Comandante militar', 'Comerciante', 'Compilador', 'Consejero',
    'Constructor', 'Copero', 'Criador de ganado', 'Defensor de la adoración verdadera',
    'Discípulo', 'Escriba', 'Escritor bíblico', 'Esclavo', 'Espía', 'Esposo', 'Evangelizador',
    'Gobernador', 'Gobernante', 'Guerrero', 'Jefe de la guardia', 'Juez', 'Levita', 'Libertador',
    'Líder', 'Mártir', 'Mediador', 'Médico', 'Misionero', 'Músico', 'Nazareo', 'Oficial de la corte',
    'Padre', 'Pastor', 'Patriarca', 'Pescador', 'Portavoz', 'Predicador', 'Príncipe', 'Profeta',
    'Prostituta', 'Protector', 'Rebelde', 'Residente extranjero', 'Rey', 'Sacerdote', 'Soldado',
    'Sumo sacerdote', 'Trabajador', 'Viudo'
  ]) with ordinality as v(value, ord)
where t.slug = 'ocupacion';

update public.character_tag_options o
set feminine_value = f.fem
from public.character_tags t,
  (values
    ('Administrador', 'Administradora'), ('Adorador de Jehová', 'Adoradora de Jehová'),
    ('Agricultor', 'Agricultora'), ('Anfitrión', 'Anfitriona'), ('Artesano', 'Artesana'),
    ('Cantor', 'Cantora'), ('Carpintero', 'Carpintera'), ('Cazador', 'Cazadora'),
    ('Colaborador de Pablo', 'Colaboradora de Pablo'), ('Compilador', 'Compiladora'),
    ('Consejero', 'Consejera'), ('Constructor', 'Constructora'),
    ('Defensor de la adoración verdadera', 'Defensora de la adoración verdadera'),
    ('Discípulo', 'Discípula'), ('Escritor bíblico', 'Escritora bíblica'), ('Esclavo', 'Esclava'),
    ('Esposo', 'Esposa'), ('Evangelizador', 'Evangelizadora'), ('Gobernador', 'Gobernadora'),
    ('Guerrero', 'Guerrera'), ('Juez', 'Jueza'), ('Libertador', 'Libertadora'),
    ('Mediador', 'Mediadora'), ('Médico', 'Médica'), ('Misionero', 'Misionera'),
    ('Músico', 'Música'), ('Nazareo', 'Nazarea'), ('Padre', 'Madre'), ('Pastor', 'Pastora'),
    ('Patriarca', 'Matriarca'), ('Pescador', 'Pescadora'), ('Predicador', 'Predicadora'),
    ('Príncipe', 'Princesa'), ('Profeta', 'Profetisa'), ('Protector', 'Protectora'),
    ('Residente extranjero', 'Residente extranjera'), ('Rey', 'Reina'),
    ('Sacerdote', 'Sacerdotisa'), ('Trabajador', 'Trabajadora'), ('Viudo', 'Viuda')
  ) as f(value, fem)
where t.slug = 'ocupacion' and o.tag_id = t.id and o.value = f.value;

-- Pueblo o nacionalidad
insert into public.character_tag_options (tag_id, value, display_order)
select t.id, v.value, v.ord::smallint
from public.character_tags t,
  unnest(array[
    'Familia humana primitiva', 'Semita', 'Israelita', 'Hebreo', 'Judío', 'Levita', 'Benjamita',
    'Danita', 'Efraimita', 'Manasita', 'Egipcio', 'Cananeo', 'Filisteo', 'Moabita', 'Amonita',
    'Edomita', 'Madianita', 'Arameo', 'Sirio', 'Asirio', 'Babilonio', 'Persa', 'Medo', 'Griego',
    'Romano', 'Fenicio', 'Etíope', 'Árabe', 'Samaritano', 'Gentil'
  ]) with ordinality as v(value, ord)
where t.slug = 'pueblo';

update public.character_tag_options o
set feminine_value = f.fem
from public.character_tags t,
  (values
    ('Hebreo', 'Hebrea'), ('Judío', 'Judía'), ('Egipcio', 'Egipcia'), ('Cananeo', 'Cananea'),
    ('Filisteo', 'Filistea'), ('Arameo', 'Aramea'), ('Sirio', 'Siria'), ('Asirio', 'Asiria'),
    ('Babilonio', 'Babilonia'), ('Medo', 'Meda'), ('Griego', 'Griega'), ('Romano', 'Romana'),
    ('Fenicio', 'Fenicia'), ('Samaritano', 'Samaritana')
  ) as f(value, fem)
where t.slug = 'pueblo' and o.tag_id = t.id and o.value = f.value;

-- Época
insert into public.character_tag_options (tag_id, value, display_order)
select t.id, v.value, v.ord::smallint
from public.character_tags t,
  unnest(array[
    'Desde la creación hasta el Diluvio', 'La época de los patriarcas',
    'El éxodo y la época de los jueces', 'La época de los reyes y los profetas',
    'El exilio y el regreso del destierro', 'El primer siglo'
  ]) with ordinality as v(value, ord)
where t.slug = 'epoca';

-- Tipos de relación
insert into public.character_tag_options (tag_id, value, display_order)
select t.id, v.value, v.ord::smallint
from public.character_tags t,
  unnest(array[
    'Padre de', 'Madre de', 'Hijo de', 'Hija de', 'Hermano de', 'Hermana de', 'Esposo de',
    'Esposa de', 'Abuelo de', 'Abuela de', 'Nieto de', 'Nieta de', 'Tío de', 'Tía de',
    'Sobrino de', 'Sobrina de', 'Primo de', 'Prima de', 'Suegro de', 'Suegra de', 'Yerno de',
    'Nuera de', 'Descendiente de', 'Antepasado de', 'Pariente de', 'Amigo de', 'Amiga de',
    'Maestro de', 'Alumno de', 'Siervo de', 'Amo de', 'Compañero de', 'Compañera de',
    'Aliado de', 'Enemigo de', 'Sucesor de', 'Predecesor de', 'Discípulo de', 'Discípula de',
    'Seguidor de'
  ]) with ordinality as v(value, ord)
where t.slug = 'relacion';

-- Cualidad (máximo 2 por personaje)
insert into public.character_tag_options (tag_id, value, display_order)
select t.id, v.value, v.ord::smallint
from public.character_tags t,
  unnest(array[
    'Amor', 'Altruismo', 'Compasión', 'Generosidad', 'Hospitalidad', 'Misericordia', 'Bondad',
    'Fe', 'Valor', 'Humildad', 'Lealtad', 'Obediencia', 'Integridad', 'Justicia', 'Sabiduría',
    'Prudencia', 'Paciencia', 'Perseverancia', 'Autodominio', 'Valentía', 'Mansedumbre',
    'Gratitud', 'Fidelidad', 'Sinceridad', 'Honradez', 'Devoción', 'Respeto', 'Determinación',
    'Sumisión', 'Aguante', 'Confianza', 'Responsabilidad', 'Impulsividad', 'Orgullo',
    'Rebelión', 'Decisión'
  ]) with ordinality as v(value, ord)
where t.slug = 'cualidad';