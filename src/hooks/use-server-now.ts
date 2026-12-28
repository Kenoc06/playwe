import { useEffect, useState } from "react";

/** Hora del servidor: no cambia aunque se modifique el reloj del dispositivo. */
export function useServerNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let active = true;
    let base: { server: number; local: number } | null = null;

    function update() {
      if (active && base) setNow(new Date(base.server + performance.now() - base.local));
    }

    async function sync() {
      const sent = performance.now();
      try {
        const response = await fetch("/api/time", { cache: "no-store" });
        if (!response.ok) throw new Error("sin hora");
        const data = (await response.json()) as { now: number };
        const local = performance.now();
        base = { server: data.now + (local - sent) / 2, local };
      } catch {
        // Sin conexión: se usa la hora del dispositivo.
        base ??= { server: Date.now(), local: performance.now() };
      }
      update();
    }

    const onVisible = () => {
      if (document.visibilityState === "visible") void sync();
    };

    void sync();
    const id = setInterval(update, 500);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return now;
}
