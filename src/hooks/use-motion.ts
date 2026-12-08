import { useEffect, useRef, useState } from "react";

/**
 * Scholarly motion primitives for the article: one transform-only progress
 * hairline and one one-shot vector reveal. Both are inert under
 * `prefers-reduced-motion: reduce` and neither can move layout.
 */

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function prefersReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION).matches;
}

/**
 * Writes the scroll fraction of the document straight to `transform: scaleX()`
 * on the progress hairline. Coalesced into a single animation frame, listening
 * passively, and never re-rendering React.
 */
export function useReadingProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let frame = 0;

    const paint = () => {
      frame = 0;
      const root = document.documentElement;
      const travel = root.scrollHeight - window.innerHeight;
      const top = window.scrollY || root.scrollTop || 0;
      const progress = travel > 0 ? Math.min(1, Math.max(0, top / travel)) : 0;
      node.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Figures and fonts change the document height after mount.
    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    resizeObserver?.observe(document.body);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resizeObserver?.disconnect();
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}

/**
 * `drawn` flips to true the first time the observed element enters the
 * viewport, and stays true: figures draw once, never on every scroll pass.
 * Without IntersectionObserver, or with reduced motion, the figure starts in
 * its final state so nothing hidden depends on JavaScript.
 */
export function useDrawOnFirstView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setDrawn(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, [threshold]);

  return { ref, drawn };
}
