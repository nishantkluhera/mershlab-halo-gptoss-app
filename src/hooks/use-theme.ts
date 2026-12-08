import { useCallback, useEffect, useState } from "react";

/**
 * Colour theme for the publication. The stored choice wins; otherwise the OS
 * preference decides. `data-theme` on `<html>` is the single switch the whole token
 * set hangs off, so a theme change re-paints without React re-rendering the article.
 */

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "mershlab-theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Inlined into `<head>` before the first paint: a returning reader with a stored
 * choice never sees the other palette flash, and a first-time reader lands on the
 * palette their OS already uses.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var k="${THEME_STORAGE_KEY}";var s=window.localStorage.getItem(k);var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";}catch(e){}})();`;

function prefersDark() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(DARK_QUERY).matches
  );
}

function readChoice(): Theme | null {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "dark" || stored === "light" ? stored : null;
  } catch {
    return null;
  }
}

function paint(theme: Theme) {
  document.documentElement.dataset["theme"] = theme;
}

function currentTheme(): Theme {
  const painted = document.documentElement.dataset["theme"];
  if (painted === "dark" || painted === "light") return painted;
  return readChoice() ?? (prefersDark() ? "dark" : "light");
}

/**
 * `theme` is null until mount so server and client agree on the first paint; the
 * boot script has already painted the right palette by then, and the initial effect
 * only publishes it to React. The system listener is live only while the reader has
 * not made an explicit choice.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(currentTheme());

    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (readChoice() !== null) return;
      const next: Theme = event.matches ? "dark" : "light";
      paint(next);
      setTheme(next);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    paint(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // A reader with storage disabled still gets the palette, just not persistence.
    }
    setTheme(next);
  }, []);

  return { theme, toggle };
}
