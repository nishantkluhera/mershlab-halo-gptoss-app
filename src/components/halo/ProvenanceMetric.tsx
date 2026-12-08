import { useEffect, useRef, useState, type ReactNode } from "react";

export type Provenance = { id: string; artifact: string; verification: string };

export function ProvenanceMetric({
  children,
  prov,
  className = "",
  underline = true,
}: {
  children: ReactNode;
  prov: Provenance;
  className?: string;
  underline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return (
    <span
      ref={ref}
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`cursor-help text-left font-[inherit] ${underline ? "border-b border-dotted border-current/40" : ""}`}
      >
        {children}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-full z-50 mt-2 block w-80 rounded-md border border-obsidian-line bg-obsidian p-3 font-mono text-[11px] leading-relaxed text-bone shadow-2xl"
        >
          <span className="block"><span className="text-bone/50">ID           </span>{prov.id}</span>
          <span className="block break-all"><span className="text-bone/50">ARTIFACT     </span>{prov.artifact}</span>
          <span className="block"><span className="text-bone/50">VERIFICATION </span><span className="text-emerald">{prov.verification}</span></span>
        </span>
      )}
    </span>
  );
}
