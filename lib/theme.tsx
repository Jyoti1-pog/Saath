"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
type TextSize = "md" | "lg" | "xl";

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (t: Theme) => void;
  textSize: TextSize;
  setTextSize: (s: TextSize) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readSystem(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [textSize, setTextSizeState] = useState<TextSize>("md");

  useEffect(() => {
    const storedTheme = (localStorage.getItem("saath:theme") as Theme | null) ?? "system";
    const storedSize = (localStorage.getItem("saath:textSize") as TextSize | null) ?? "md";
    setThemeState(storedTheme);
    setTextSizeState(storedSize);
  }, []);

  useEffect(() => {
    const apply = () => {
      const next = theme === "system" ? readSystem() : theme;
      setResolvedTheme(next);
      document.documentElement.classList.toggle("dark", next === "dark");
    };
    apply();
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }
  }, [theme]);

  useEffect(() => {
    if (textSize === "md") document.documentElement.removeAttribute("data-text-size");
    else document.documentElement.setAttribute("data-text-size", textSize);
  }, [textSize]);

  const setTheme = (t: Theme) => {
    localStorage.setItem("saath:theme", t);
    setThemeState(t);
  };
  const setTextSize = (s: TextSize) => {
    localStorage.setItem("saath:textSize", s);
    setTextSizeState(s);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, textSize, setTextSize }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
