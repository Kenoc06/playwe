"use client";

import { useSyncExternalStore } from "react";
import {
  applyTheme,
  getAppliedTheme,
  nextTheme,
  subscribeToTheme,
  writeStoredTheme,
  type Theme,
} from "@/lib/theme";
import { MoonIcon, SunIcon } from "./icons";
import { iconButtonClass } from "./styles";

const getServerTheme = (): Theme => "dark";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, getAppliedTheme, getServerTheme);
  const next = nextTheme(theme);

  function toggle() {
    applyTheme(next);
    writeStoredTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={next === "light" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      className={iconButtonClass}
    >
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
