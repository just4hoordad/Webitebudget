import { createContext, useContext, useEffect, useState, useCallback } from "react";

const DesignThemeContext = createContext();

export const DESIGN_THEMES = [
  { key: "bento", className: "theme-bento" },
  { key: "basket", className: "theme-basket" },
  { key: "field", className: "theme-field" },
  { key: "prep", className: "theme-prep" },
  { key: "market", className: "theme-market" },
];

const STORAGE_KEY = "bb_design_theme";
const DEFAULT_THEME = "bento";

function classForKey(key) {
  return DESIGN_THEMES.find((t) => t.key === key)?.className || "theme-bento";
}

export function DesignThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && DESIGN_THEMES.some((t) => t.key === stored)) return stored;
    } catch { /* ignore */ }
    return DEFAULT_THEME;
  });

  useEffect(() => {
    const root = document.documentElement;
    DESIGN_THEMES.forEach((t) => root.classList.remove(t.className));
    root.classList.add(classForKey(theme));
    try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* ignore */ }
  }, [theme]);

  const setTheme = useCallback((key) => {
    if (!DESIGN_THEMES.some((t) => t.key === key)) return;
    setThemeState(key);
  }, []);

  return (
    <DesignThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </DesignThemeContext.Provider>
  );
}

export const useDesignTheme = () => useContext(DesignThemeContext);