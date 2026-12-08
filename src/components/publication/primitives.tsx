import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import type { Provenance } from "@/components/halo/data";

/** Concentric containment mark: the guard loop around the model. */
export function ContainmentMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="1.4" />
      <path d="M16 3v6M29 16h-6M16 29v-6M3 16h6" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="2" fill="currentColor" />
    </svg>
  );
}

/** Inline metric whose artifact and verification record open on hover or focus. */
export function ProvenanceMetric({
  metric,
  children,
  className = "",
}: {
  metric: Provenance;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={`provenance-trigger ${className}`}
          aria-describedby={open ? id : undefined}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        >
          {children}
        </button>
      </PopoverTrigger>
      <PopoverContent
        id={id}
        className="provenance-popover"
        sideOffset={10}
        collisionPadding={16}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <div className="provenance-row">
          <span>ID</span>
          <code>{metric.id}</code>
        </div>
        <div className="provenance-row">
          <span>ARTIFACT</span>
          <code>{metric.artifact}</code>
        </div>
        <div className="provenance-row">
          <span>VERIFICATION</span>
          <code>{metric.verification}</code>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    },
    [],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      if (timer.current !== undefined) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), 1800);
    } catch {
      setState("failed");
    }
  }
  return (
    <span className="copy-control" data-state={state}>
      <Button type="button" variant="ghost" size="sm" onClick={copy} aria-label={label}>
        {state === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span className="copy-label">{state === "copied" ? "Copied" : "Copy"}</span>
      </Button>
      <span className="ar-sr-only" role="status">
        {state === "copied" ? "Copied to clipboard." : ""}
      </span>
      {state === "failed" && (
        <span role="alert" className="copy-error">
          Select the text to copy.
        </span>
      )}
    </span>
  );
}
