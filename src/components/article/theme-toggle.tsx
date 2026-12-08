import { useTheme } from "@/hooks/use-theme";

/**
 * Paper ⇄ Obsidian Research. Both glyphs are mounted and only one is shown, so the
 * switch can never reflow the 48px bar; the label is static on the server and becomes
 * specific after mount, which keeps hydration exact.
 */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const label =
    theme === "dark"
      ? "Switch to the Paper light theme"
      : theme === "light"
        ? "Switch to the Obsidian Research dark theme"
        : "Switch colour theme";

  return (
    <button type="button" className="ar-theme" onClick={toggle} aria-label={label} title={label}>
      <svg
        className="ar-theme-glyph ar-theme-moon"
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M10.7 1.8a6.3 6.3 0 1 0 3.6 9.7 7.1 7.1 0 0 1-3.6-9.7Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        className="ar-theme-glyph ar-theme-sun"
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
          <path d="M8 1.1v1.7M8 13.2v1.7M1.1 8h1.7M13.2 8h1.7" />
          <path d="M3.2 3.2 4.4 4.4M11.6 11.6l1.2 1.2M12.8 3.2 11.6 4.4M4.4 11.6l-1.2 1.2" />
        </g>
      </svg>
    </button>
  );
}
