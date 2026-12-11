"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      title={`Switch to ${isDark ? "Light" : "Dark"} mode`}
      className="group inline-flex items-center gap-2 rounded-xl border border-cyan-500/25 bg-slate-950/70 px-3 py-1.5 font-mono text-xs text-slate-200 transition-all hover:border-cyan-400/50 hover:shadow-[0_0_16px_rgba(34,211,238,0.2)]"
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-300 transition-transform duration-300 group-hover:rotate-45" />
          <span className="hidden sm:inline">LIGHT</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-indigo-600 transition-transform duration-300 group-hover:-rotate-12" />
          <span className="hidden sm:inline">DARK</span>
        </>
      )}
    </button>
  );
}
