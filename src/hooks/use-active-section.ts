import { useEffect, useState } from "react";

/** The gutter index only exists on wide screens; below this it does no work. */
export const MINIMAP_QUERY = "(min-width: 1360px)";

/** The reading line: a section becomes current when its heading crosses this offset. */
const READING_LINE = 140;

export type ActiveSectionOptions = {
  /** Media query that gates the work. Defaults to the article's gutter breakpoint. */
  query?: string;
  /** Viewport offset a heading crosses to become current. */
  offset?: number;
};

/**
 * Tracks which article section the reader is in. Reads are coalesced into one
 * animation frame, the listener is passive, and state only changes when the section
 * actually changes — so scrolling never re-renders the article.
 */
export function useActiveSection(ids: readonly string[], options: ActiveSectionOptions = {}) {
  const query = options.query ?? MINIMAP_QUERY;
  const offset = options.offset ?? READING_LINE;
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let frame = 0;
    const wide =
      typeof window.matchMedia === "function"
        ? window.matchMedia(query)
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
        if (node.getBoundingClientRect().top <= offset) current = id;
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
  }, [ids, query, offset]);

  return active;
}
