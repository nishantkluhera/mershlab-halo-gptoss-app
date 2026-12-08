import { useEffect, useState } from "react";

/** The gutter index only exists on wide screens; below this it does no work. */
export const MINIMAP_QUERY = "(min-width: 1360px)";

/** The reading line: a section becomes current when its heading crosses this offset. */
const READING_LINE = 140;

/**
 * Tracks which article section the reader is in. Reads are coalesced into one
 * animation frame, the listener is passive, and state only changes when the section
 * actually changes — so scrolling never re-renders the article.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let frame = 0;
    const wide =
      typeof window.matchMedia === "function"
        ? window.matchMedia(MINIMAP_QUERY)
        : ({ matches: true } as MediaQueryList);

    const measure = () => {
      frame = 0;
      if (!wide.matches) {
        setActive(null);
        return;
      }
      let current: string | null = null;
      for (const id of ids) {
        const node = document.getElementById(id);
        if (!node) continue;
        if (node.getBoundingClientRect().top <= READING_LINE) current = id;
      }
      setActive((previous) => (previous === current ? previous : current));
    };

    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const onChange = () => schedule();
    wide.addEventListener?.("change", onChange);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      wide.removeEventListener?.("change", onChange);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [ids]);

  return active;
}
