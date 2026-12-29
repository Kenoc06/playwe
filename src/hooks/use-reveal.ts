import { useEffect, useState } from "react";

/** Recuerda qué intento se acaba de enviar y si su animación sigue en curso. */
export function useReveal(durationMs: number) {
  const [state, setState] = useState<{ index: number | null; active: boolean }>({
    index: null,
    active: false,
  });

  useEffect(() => {
    if (!state.active) return;
    const id = setTimeout(() => setState((s) => ({ ...s, active: false })), durationMs);
    return () => clearTimeout(id);
  }, [state, durationMs]);

  return {
    index: state.index,
    active: state.active,
    start: (index: number) => setState({ index, active: true }),
    reset: () => setState({ index: null, active: false }),
  };
}
