import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const readTheme = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

/**
 * Light/dark theme. Initial value is applied pre-paint in index.html
 * (saved choice, else dark). Only an explicit toggle is persisted.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0b1220" : "#f6f3ec");
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", next); } catch { /* storage unavailable */ }
      return next;
    });
  }, []);

  return { theme, toggle };
}
