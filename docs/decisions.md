# Decisiones de diseño

## Character Dle (cambios a la especificación)

- Se elimina la etiqueta "Función". La etiqueta "Cualidad" la reemplaza (1 o 2 valores por personaje).
- Comparación (antes: verde/rojo), ahora:
  - Verde: los valores son exactamente iguales.
  - Amarillo: coinciden en al menos un valor.
  - Rojo: no coincide ninguno.
- Todas las etiquetas comparables viven en `character_tag_values`, con listas cerradas en
  `character_tag_options`. Una clave foránea compuesta impide valores fuera de la lista.