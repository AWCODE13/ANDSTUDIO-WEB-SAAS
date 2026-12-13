"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === "dark" ? "terang" : "gelap";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Ganti ke tema ${next}`}
      title={`Tema ${next}`}
      aria-pressed={theme === "dark"}
      className="grid size-11 place-items-center rounded-[10px] border border-line bg-surface text-ink transition-colors hover:bg-surface-2"
    >
      {theme === "dark" ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
    </button>
  );
}
