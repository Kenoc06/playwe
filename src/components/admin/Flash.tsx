const MESSAGES: Record<string, string> = {
  creada: "Palabra creada.",
  guardada: "Cambios guardados.",
  programada: "Palabra programada.",
  quitada: "Asignación quitada.",
  eliminada: "Palabra eliminada.",
  creado: "Personaje creado.",
  guardado: "Cambios guardados.",
  programado: "Personaje programado.",
  eliminado: "Personaje eliminado.",
  "valor-agregado": "Valor añadido a la lista.",
  "valor-guardado": "Valor guardado.",
  "valor-eliminado": "Valor eliminado.",
  "tablero-guardado": "Tablero guardado como borrador.",
  "crucigrama-revisado": "Marcado como revisado. Ya puedes programarlo.",
  "crucigrama-borrador": "Vuelve a ser borrador.",
  "crucigrama-programado": "Crucigrama programado.",
  "crucigrama-eliminado": "Crucigrama eliminado.",
};

export function Flash({ code }: { code?: string }) {
  const message = code ? MESSAGES[code] : undefined;
  if (!message) return null;
  return (
    <p
      role="status"
      className="border-line bg-correct text-on-accent rounded-2xl border-2 px-4 py-3 font-bold"
    >
      {message}
    </p>
  );
}
