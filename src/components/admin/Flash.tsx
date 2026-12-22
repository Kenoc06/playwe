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
};

export function Flash({ code }: { code?: string }) {
  const message = code ? MESSAGES[code] : undefined;
  if (!message) return null;
  return (
    <p role="status" className="border-line bg-correct text-on-accent rounded-2xl border-2 px-4 py-3 font-bold">
      {message}
    </p>
  );
}