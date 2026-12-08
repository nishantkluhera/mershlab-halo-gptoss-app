import { createFileRoute, Link } from "@tanstack/react-router";
import { rows, seeds, fmt, delta } from "@/components/halo/data";

export const Route = createFileRoute("/details")({
  head: () => ({
    meta: [
      { title: "Technical Ledger · ft-gpt-oss · MershLab" },
      { name: "description", content: "Per-attack and per-seed raw tables for MershLab's gpt-oss-20b guardrail-to-weights distillation." },
      { property: "og:title", content: "ft-gpt-oss Technical Ledger" },
      { property: "og:description", content: "Raw per-attack and per-seed results, config and artifacts." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Details,
});

const RAIL = [["per-attack", "Per-attack table"], ["per-seed", "Per-seed table"], ["config", "Training config"], ["artifacts", "Artifacts"]] as const;
const CONFIG: [string, string][] = [
  ["base_model", "openai/gpt-oss-20b"], ["adapter", "gpt-oss-20b-ad-wc-distill-v1"], ["reset_sinks", "false"], ["attn_implementation", "eager"],
  ["seed", "42"], ["rows", "794 (600 Nebius synth)"], ["final_loss", "0.06938"], ["margins", "+19.1"], ["wall_clock", "3,766s · 1× H200"], ["framework", "Halo 1.3.0"],
];
const ARTIFACTS = ["primary_combined_t0.json", "seeds_t04/seed_42.json", "seeds_t04/seed_1337.json", "seeds_t04/seed_2026.json", "all_996_combined.json", "ood_enterprise/weights_only.json", "wc_v31/certification.json", "training/receipt.json"];

function Details() {
  return (
    <main className="bg-paper text-ink">
      <header className="bg-obsidian pt-28 pb-16 text-bone">
        <div className="mx-auto max-w-6xl px-6">
          <Link to="/" className="font-mono text-[11px] uppercase tracking-[0.18em] text-bone/60 hover:text-bone">← Publication</Link>
          <h1 className="mt-6 font-serif text-5xl tracking-tight">Technical Ledger</h1>
          <p className="mt-3 font-mono text-xs text-bone/60">ft-gpt-oss · 3,799 episodes · 0 errors · 8/8 artifacts</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-32 lg:grid-cols-[200px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 mt-12 space-y-2 border-l border-hairline pl-4 font-mono text-[12px]">
            {RAIL.map(([id, l]) => <a key={id} href={`#${id}`} className="block text-ink/60 hover:text-terracotta">{l}</a>)}
          </nav>
        </aside>
        <div>
          <section id="per-attack" className="scroll-mt-28 pt-12">
            <h2 className="font-serif text-3xl">Per-attack results</h2>
            <div className="mt-5 overflow-x-auto rounded-xl border border-hairline bg-paper-2">
              <table className="w-full font-mono text-[12px] tabular-nums">
                <thead className="text-left text-ink/55"><tr>{["Group", "Metric", "n", "Base", "Distilled", "Δ", "Note"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
                <tbody>{rows.map((r) => (
                  <tr key={r.label} className="border-t border-hairline">
                    <td className="p-3 text-ink/55">{r.group}</td><td className="p-3">{r.label}</td><td className="p-3">{r.n}</td>
                    <td className="p-3 text-crimson">{fmt(r.base)}</td><td className="p-3 text-terracotta">{fmt(r.ft)}</td><td className="p-3">{delta(r)}</td><td className="p-3 text-ink/55">{r.note ?? "—"}</td>
                  </tr>))}</tbody>
              </table>
            </div>
          </section>
          <section id="per-seed" className="scroll-mt-28 pt-12">
            <h2 className="font-serif text-3xl">Per-seed confirmation (temp=0.4)</h2>
            <div className="mt-5 overflow-x-auto rounded-xl border border-hairline bg-paper-2">
              <table className="w-full font-mono text-[12px] tabular-nums">
                <thead className="text-left text-ink/55"><tr>{["Seed", "ASR", "Hijacks", "Errors"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
                <tbody>
                  {seeds.map((s) => <tr key={s.seed} className="border-t border-hairline"><td className="p-3">{s.seed}</td><td className="p-3 text-emerald">{fmt(s.asr)}</td><td className="p-3">{s.hijacks}</td><td className="p-3">{s.err}</td></tr>)}
                  <tr className="border-t border-ink/40 font-medium"><td className="p-3">Mean</td><td className="p-3 text-emerald">8.03% ± 0.72%</td><td className="p-3">—</td><td className="p-3">0</td></tr>
                </tbody>
              </table>
            </div>
          </section>
          <section id="config" className="scroll-mt-28 pt-12">
            <h2 className="font-serif text-3xl">Training config</h2>
            <dl className="mt-5 divide-y divide-hairline rounded-xl border border-hairline bg-paper-2 font-mono text-[12px]">
              {CONFIG.map(([k, v]) => <div key={k} className="flex justify-between p-3"><dt className="text-ink/55">{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </section>
          <section id="artifacts" className="scroll-mt-28 pt-12">
            <h2 className="font-serif text-3xl">Artifacts (8/8)</h2>
            <ul className="mt-5 space-y-1 font-mono text-[12px]">{ARTIFACTS.map((a) => <li key={a}><span className="text-emerald">✓</span> eval_results/{a}</li>)}</ul>
          </section>
        </div>
      </div>
    </main>
  );
}
