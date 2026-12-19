select public.seed_character('Pedro', 'Simón; Simeón; Cefas; Simón Pedro (Pedro: Trozo de roca)',
  'Apóstol de Jesucristo, originalmente pescador de Galilea. Fue uno de los discípulos más destacados de Jesús y recibió importantes responsabilidades en la congregación cristiana primitiva.',
  array['Mateo','Hechos','1 Pedro'], array['Simón','Simeón','Cefas','Simón Pedro'],
  'Masculino', 'Mateo', array['Pescador','Apóstol'], array['Judío','Israelita'],
  'El primer siglo', 'Hermano de', 'Andrés', array['Fe','Valor']);

select public.seed_character('Timoteo', 'Que Honra a Dios',
  'Cristiano de Listra, hijo de una mujer judía llamada Eunice y de padre griego. Fue compañero de viajes del apóstol Pablo y se destacó por su fe sincera, su servicio dedicado y su interés genuino por los demás.',
  array['Hechos','Filipenses','1 Timoteo'], array[]::text[],
  'Masculino', 'Hechos', array['Evangelizador','Misionero','Colaborador de Pablo'], array['Judío','Griego'],
  'El primer siglo', 'Hijo de', 'Eunice', array['Fe','Amor']);

select public.seed_character('Manóah', 'Descanso',
  'Hombre de la tribu de Dan que vivía en Zorá. Fue un devoto adorador de Jehová y padre de Sansón. Le pidió a Jehová que enviara nuevamente a su mensajero para recibir instrucciones sobre la crianza de su hijo.',
  array['Jueces'], array[]::text[],
  'Masculino', 'Jueces', array['Adorador de Jehová','Padre'], array['Danita','Israelita'],
  'El éxodo y la época de los jueces', 'Padre de', 'Sansón', array['Fe','Devoción']);

select public.seed_character('Gedeón', 'Jerubaal (Que Baal Haga Defensa Legal)',
  'Juez de Israel perteneciente a la tribu de Manasés. Jehová lo utilizó para liberar a Israel de la opresión madianita mediante un ejército de solo 300 hombres. Se destacó por su fe y modestia.',
  array['Jueces','Hebreos'], array['Jerubaal'],
  'Masculino', 'Jueces', array['Juez','Libertador','Guerrero'], array['Israelita','Manasita'],
  'El éxodo y la época de los jueces', 'Hijo de', 'Joás', array['Fe','Humildad']);

select public.seed_character('Noemí', 'Mará (Amarga)',
  'Mujer de Belén, esposa de Elimélec y suegra de Rut. Después de perder a su esposo y a sus dos hijos en Moab, regresó a Belén acompañada de Rut. Jehová le permitió recuperar la alegría mediante el nacimiento de su nieto Obed.',
  array['Rut','Mateo'], array['Mará'],
  'Femenino', 'Rut', array['Esposo','Padre','Viudo'], array['Israelita','Judío'],
  'El éxodo y la época de los jueces', 'Suegra de', 'Rut', array['Amor','Lealtad']);

select public.seed_character('Coré', 'Posiblemente: Calvo; Calvicie',
  'Levita de la familia de Qohat que encabezó una rebelión contra la autoridad de Moisés y Aarón en el desierto. Buscó gloria para sí mismo y desafió a quienes Jehová había nombrado, por lo que murió como consecuencia de su rebelión.',
  array['Éxodo','Números','Judas'], array[]::text[],
  'Masculino', 'Éxodo', array['Levita','Rebelde'], array['Israelita','Levita'],
  'El éxodo y la época de los jueces', 'Primo de', 'Moisés', array['Orgullo','Rebelión']);

select public.seed_character('Zipora', 'Pájaro; posiblemente: Pajarito',
  'Hija de Jetró y esposa de Moisés. Dio a luz a Guersom y Eliezer. En una ocasión actuó con decisión para cumplir un requisito divino relacionado con la circuncisión de su hijo.',
  array['Éxodo'], array[]::text[],
  'Femenino', 'Éxodo', array['Esposo','Padre'], array['Madianita'],
  'El éxodo y la época de los jueces', 'Esposa de', 'Moisés', array['Valor','Decisión']);

select public.seed_character('Aarón', null,
  'Hijo de Amram y Jokébed, hermano de Míriam y Moisés. Jehová lo nombró portavoz de Moisés y primer sumo sacerdote de Israel.',
  array['Éxodo','Levítico','Números'], array[]::text[],
  'Masculino', 'Éxodo', array['Sacerdote','Sumo sacerdote','Profeta','Portavoz'], array['Israelita','Levita'],
  'El éxodo y la época de los jueces', 'Hermano de', 'Moisés', array['Devoción','Obediencia']);

select public.seed_character('Jacob', 'Israel (Contendiente [Perseverante] con Dios); Que Ase el Talón; Suplantador',
  'Hijo de Isaac y Rebeca, y hermano gemelo de Esaú. Jehová le cambió el nombre a Israel; llegó a ser padre de los doce hijos que dieron origen a las tribus de Israel.',
  array['Génesis','Oseas','Hebreos'], array['Israel'],
  'Masculino', 'Génesis', array['Patriarca','Pastor'], array['Hebreo','Israelita'],
  'La época de los patriarcas', 'Padre de', 'los doce hijos que dieron origen a las tribus de Israel', array['Fe','Perseverancia']);

select public.seed_character('Potifar', 'Forma abreviada de Potifera',
  'Oficial de la corte egipcia y jefe de la guardia de corps de Faraón. Compró a José como esclavo y le confió la administración de su casa, pero después lo encarceló al creer las acusaciones de su esposa.',
  array['Génesis'], array[]::text[],
  'Masculino', 'Génesis', array['Oficial de la corte','Jefe de la guardia'], array['Egipcio'],
  'La época de los patriarcas', 'Amo de', 'José', array['Confianza','Justicia']);

select public.seed_character('Rubén', '¡Vean, un Hijo!',
  'Primogénito de Jacob y Lea. Intentó impedir que sus hermanos mataran a José y propuso dejarlo en una cisterna con la intención de rescatarlo después; perdió los derechos de primogénito por su conducta.',
  array['Génesis','1 Crónicas'], array[]::text[],
  'Masculino', 'Génesis', array['Pastor','Cabeza de tribu'], array['Israelita','Hebreo'],
  'La época de los patriarcas', 'Hijo de', 'Jacob y Lea', array['Compasión','Responsabilidad']);

select public.seed_character('Lot', null,
  'Sobrino de Abrahán e hijo de Harán. Se estableció cerca de Sodoma y fue rescatado por ángeles antes de la destrucción de la ciudad. La Biblia lo describe como un hombre justo.',
  array['Génesis','2 Pedro'], array[]::text[],
  'Masculino', 'Génesis', array['Pastor','Residente extranjero'], array['Hebreo'],
  'La época de los patriarcas', 'Sobrino de', 'Abrahán', array['Fe','Hospitalidad']);

select public.seed_character('Esaú', 'Edom (Rojo); Esaú (Velludo)',
  'Hijo primogénito de Isaac y Rebeca, y hermano gemelo de Jacob. Fue un cazador hábil y vendió su primogenitura por un plato de comida, demostrando que no valoraba los asuntos espirituales.',
  array['Génesis','Romanos','Hebreos'], array['Edom'],
  'Masculino', 'Génesis', array['Cazador','Patriarca'], array['Hebreo','Edomita'],
  'La época de los patriarcas', 'Hijo de', 'Isaac y Rebeca', array['Generosidad','Impulsividad']);

select public.seed_character('Sansón', 'De una raíz que significa: Sol',
  'Hijo de Manóah, de la tribu de Dan. Fue juez de Israel y Jehová le dio una fuerza extraordinaria para comenzar a liberar a los israelitas de los filisteos.',
  array['Jueces','Hebreos'], array[]::text[],
  'Masculino', 'Jueces', array['Juez','Libertador','Nazareo','Guerrero'], array['Israelita','Danita'],
  'El éxodo y la época de los jueces', 'Hijo de', 'Manóah', array['Fe','Valor']);

select public.seed_character('Ezequías', 'Jehová Fortalece',
  'Rey de Judá que promovió con celo la adoración verdadera y se adhirió a Jehová. Cuando Jerusalén estuvo amenazada por Asiria, confió en Jehová y recibió su ayuda.',
  array['2 Reyes','2 Crónicas','Isaías'], array[]::text[],
  'Masculino', '2 Reyes', array['Rey','Compilador'], array['Judío','Israelita'],
  'La época de los reyes y los profetas', 'Hijo de', 'Acaz', array['Fe','Lealtad']);

select public.seed_character('Isaías', 'Salvación de Jehová',
  'Profeta que sirvió en Judá y Jerusalén durante los reinados de Uzías, Jotán, Acaz y Ezequías. Transmitió numerosos mensajes de Jehová, entre ellos profecías sobre el Mesías.',
  array['Isaías','2 Reyes','2 Crónicas'], array[]::text[],
  'Masculino', 'Isaías', array['Profeta','Escritor bíblico'], array['Judío','Israelita'],
  'La época de los reyes y los profetas', 'Hijo de', 'Amoz', array['Fe','Valor']);

select public.seed_character('Jeremías', 'Jehová Ensalza; Jehová Levanta',
  'Profeta de Jehová originario de Anatot. Anunció la destrucción de Jerusalén y soportó oposición, maltrato y encarcelamiento sin dejar de transmitir el mensaje divino.',
  array['Jeremías','2 Reyes','2 Crónicas'], array[]::text[],
  'Masculino', 'Jeremías', array['Profeta','Sacerdote','Escritor bíblico'], array['Judío','Israelita','Levita'],
  'La época de los reyes y los profetas', 'Hijo de', 'Hilquías', array['Valor','Aguante']);

select public.seed_character('Pablo', 'Saulo; Saulo de Tarso',
  'Apóstol de Jesucristo a las naciones. Antes perseguía a los cristianos, pero se convirtió y dedicó su vida a predicar las buenas noticias y fortalecer las congregaciones.',
  array['Hechos','Romanos','2 Timoteo'], array['Saulo','Saulo de Tarso'],
  'Masculino', 'Hechos', array['Apóstol','Evangelizador','Misionero','Escritor bíblico'], array['Judío','Israelita','Benjamita'],
  'El primer siglo', 'Compañero de', 'Bernabé', array['Valor','Perseverancia']);

select public.seed_character('Nehemías', 'Jehová Consuela',
  'Judío que sirvió como copero del rey persa Artajerjes. Viajó a Jerusalén y dirigió la reconstrucción de sus murallas, pese a la oposición, y promovió la restauración de la adoración verdadera.',
  array['Nehemías','Esdras','Daniel'], array[]::text[],
  'Masculino', 'Nehemías', array['Copero','Gobernador'], array['Judío','Israelita'],
  'La época de los reyes y los profetas', 'Hermano de', 'Hanani', array['Fe','Valor']);

select public.seed_character('Josías', 'Jehová Sana',
  'Rey de Judá que comenzó a buscar a Jehová siendo joven. Promovió una importante reforma religiosa, eliminó la idolatría y restableció la celebración de la Pascua.',
  array['2 Reyes','2 Crónicas','Jeremías'], array[]::text[],
  'Masculino', '2 Reyes', array['Rey'], array['Judío','Israelita'],
  'La época de los reyes y los profetas', 'Hijo de', 'Amón', array['Lealtad','Valor']);

select public.seed_character('Salomón', 'Pacífico',
  'Hijo de David y tercer rey de Israel. Jehová le concedió gran sabiduría; construyó el templo de Jerusalén y escribió parte de los libros de Proverbios, Eclesiastés y El Cantar de los Cantares.',
  array['1 Reyes','2 Crónicas','Proverbios'], array[]::text[],
  'Masculino', '1 Reyes', array['Rey','Escritor bíblico'], array['Israelita','Judío'],
  'La época de los reyes y los profetas', 'Hijo de', 'David y Bat-seba', array['Sabiduría','Justicia']);

select public.seed_character('Moisés', 'Sacado (Salvado) del Agua',
  'Hijo de Amram y Jokébed. Jehová lo utilizó para liberar a Israel de Egipto, transmitir la Ley y guiar al pueblo durante su travesía por el desierto.',
  array['Éxodo','Números','Deuteronomio'], array[]::text[],
  'Masculino', 'Éxodo', array['Profeta','Libertador','Mediador','Líder'], array['Israelita','Levita'],
  'El éxodo y la época de los jueces', 'Hermano de', 'Aarón', array['Fe','Mansedumbre']);

select public.seed_character('Josué', 'Jehová Es Salvación',
  'Hijo de Nun y fiel colaborador de Moisés. Dirigió a Israel en la conquista de Canaán y ayudó a repartir la tierra entre las tribus.',
  array['Éxodo','Josué','Jueces'], array[]::text[],
  'Masculino', 'Josué', array['Espía','Guerrero','Líder'], array['Israelita','Efraimita'],
  'El éxodo y la época de los jueces', 'Sucesor de', 'Moisés', array['Fe','Valor']);

select public.seed_character('Daniel', 'Mi Juez Es Dios',
  'Judío llevado cautivo a Babilonia cuando era joven. Sirvió en la corte de varios gobernantes y se mantuvo fiel a Jehová, incluso cuando su vida estuvo en peligro.',
  array['Daniel','Ezequiel','Mateo'], array[]::text[],
  'Masculino', 'Daniel', array['Profeta','Gobernante','Escritor bíblico'], array['Judío','Israelita'],
  'La época de los reyes y los profetas', 'Compañero de', 'Sadrac, Mesac y Abednego', array['Integridad','Fe']);

drop function public.seed_character(text, text, text, text[], text[], text, text, text[], text[], text, text, text, text[]);

-- Verificación
select count(*) as personajes from public.characters;
select t.slug, count(*) as valores
from public.character_tag_values v
join public.character_tags t on t.id = v.tag_id
group by t.slug order by t.slug;
select count(*) as nombres_de_busqueda from public.character_aliases;