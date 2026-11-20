"use client";

import { useTheme } from "next-themes";
import type { ReactElement } from "react";

import { MoonIcon, SunIcon } from "@/components/icons";

type ThemeName = "light" | "dark";

const BUTTON_CLASSES =
  "header-icon inline-flex size-10 shrink-0 items-center justify-center rounded-md text-chrome-foreground outline-none " +
  "[&_svg]:pointer-events-none [&_svg]:shrink-0";

const NEXT_THEME_LABEL: Record<ThemeName, string> = {
  light: "Cambiar a tema claro",
  dark: "Cambiar a tema oscuro",
};

function isThemeName(value: string | undefined): value is ThemeName {
  return value === "light" || value === "dark";
}

function applyTheme(next: ThemeName, setTheme: (theme: string) => void): void {
  document.documentElement.dataset.theme = next;
  setTheme(next);
}

export function ThemeToggle(): ReactElement {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const effective: ThemeName = isThemeName(theme) ? theme : "dark";
  const resolved: ThemeName = resolvedTheme === "light" ? "light" : "dark";
  const next: ThemeName = effective === "light" ? "dark" : "light";

  return (
    <button type="button" className={BUTTON_CLASSES} aria-label={NEXT_THEME_LABEL[next]} onClick={() => applyTheme(next, setTheme)}>
      {resolved === "dark" ? <MoonIcon className="size-6" /> : <SunIcon className="size-6" />}
    </button>
  );
}
