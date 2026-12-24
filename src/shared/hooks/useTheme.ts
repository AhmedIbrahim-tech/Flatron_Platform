import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "flatron-theme";

function readInitialTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      console.warn("The selected theme could not be saved in this browser.");
    }
  };

  return { toggleTheme, isDark: theme === "dark" };
}
