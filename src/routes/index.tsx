import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ProvenanceMetric, type Provenance } from "@/components/halo/ProvenanceMetric";
import { rows, fmt, delta } from "@/components/halo/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cross-Architecture Guardrail-to-Weights Distillation on gpt-oss-20b · MershLab" },
      { name: "description", content: "MershLab's ft-gpt-oss Halo 2026 submission: closed-loop White Circle distillation cuts unseen AgentDojo ASR 42.77% → 7.43% with live attention sinks preserved." },
      { property: "og:title", content: "Guardrail-to-Weights Distillation on gpt-oss-20b" },
      { property: "og:description", content: "42.77% → 7.43% unseen AgentDojo ASR, sinks preserved, zero-shot cross-architecture transfer." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SECTIONS = [
  ["premise", "Premise"],
  ["architecture", "Architecture"],
  ["results", "Results"],
  ["honesty", "Honesty"],
  ["cross-arch", "Cross-Arch"],
  ["reproduce", "Reproduce"],
  ["platforms", "Platforms"],
] as const;

const P = (id: string, artifact: string, verification: string): Provenance => ({ id, artifact, verification });

function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`font-mono text-[11px] uppercase tracking-[0.18em] tabular-nums ${dark ? "text-bone/60" : "text-ink/55"}`}>
      {children}
    </p>
  );
}

function Section({ id, dark, alt, children }: { id: string; dark?: boolean; alt?: boolean; children: ReactNode }) {
  const bg = dark ? (alt ? "bg-obsidian-2 text-bone" : "bg-obsidian text-bone") : alt ? "bg-paper-2 text-ink" : "bg-paper text-ink";
  return (
    <section id={id} className={`scroll-mt-28 pt-24 pb-24 border-t ${dark ? "border-obsidian-line" : "border-hairline"} ${bg}`}>
      <div className="mx-auto max-w-6xl px-6">{children}</div>
    </section>
  );
}

function H2({ children }: { children: ReactNode }) {
  return <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight md:text-5xl">{children}</h2>;
}

function useActive() {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setProgress(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight));
      let idx = 0;
      SECTIONS.forEach(([id], i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) idx = i;
      });
      setActive(idx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return { active, progress };
}

function Nav({ active }: { active: number }) {
  return (
    <nav className="fixed left-1/2 top-4 z-40 -translate-x-1/2 rounded-full border border-hairline bg-paper-2/75 px-2 py-1.5 shadow-lg backdrop-blur-md">
      <ul className="flex items-center gap-0.5 text-[13px]">
        {SECTIONS.map(([id, label], i) => (
          <li key={id} className="hidden md:block">
            <a href={`#${id}`} className={`whitespace-nowrap rounded-full px-3 py-1.5 transition-colors ${active === i ? "bg-ink text-paper" : "text-ink/70 hover:text-ink"}`}>
              {label}
            </a>
          </li>
        ))}
        <li>
          <Link to="/details" className="ml-1 inline-block whitespace-nowrap rounded-full bg-terracotta px-3.5 py-1.5 font-medium text-paper">
            Details →
          </Link>
        </li>
      </ul>
    </nav>
  );
}

function ProgressCapsule({ active, progress }: { active: number; progress: number }) {
  const label = SECTIONS[active]?.[1] ?? "Premise";
  return (
    <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-obsidian-line bg-obsidian/90 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-bone tabular-nums backdrop-blur-md">
      <span>{String(active).padStart(2, "0")} · {label}</span>
      <span className="h-1 w-28 overflow-hidden rounded-full bg-bone/15">
        <span className="block h-full bg-terracotta" style={{ width: `${Math.round(progress * 100)}%` }} />
      </span>
      <span className="text-bone/50">06</span>
    </div>
  );
}

function LoopDiagram() {
  const [hover, setHover] = useState<string>("loop");
  const nodes = [
    { id: "base", x: 90, y: 70, label: "gpt-oss-20b", sub: "base · sinks live", c: "var(--crimson)" },
    { id: "wc", x: 430, y: 70, label: "White Circle v3.1", sub: "oracle · 231/231", c: "var(--cobalt)" },
    { id: "corpus", x: 430, y: 230, label: "Verdict corpus", sub: "794 rows · 0 contam.", c: "var(--ink)" },
    { id: "lora", x: 90, y: 230, label: "LoRA · reset_sinks: false", sub: "eager attn · loss 0.06938", c: "var(--terracotta)" },
  ];
  const info: Record<string, string> = {
    base: "Base model rollouts on AgentDojo-style traces. Pretrained attention sinks are kept untouched.",
    wc: "Every rollout is judged live by White Circle v3.1. 231/231 certified at 0% FPR.",
    corpus: "Verdicts become preference pairs; 600 rows synthesized via Nebius Token Factory.",
    lora: "Adapter trained with sinks frozen-in-place, served directly by vLLM --enable-lora.",
    loop: "Closed loop: base rollouts → live White Circle v3.1 verdicts (231/231 at 0% FPR) → 794-row corpus → sink-preserving LoRA (reset_sinks: false). Primary ASR 42.77% → 7.43%.",
  };
  const label = { base: "Stage 1 · Rollouts", wc: "Stage 2 · Oracle", corpus: "Stage 3 · Corpus", lora: "Stage 4 · Adapter", loop: "Summary · Closed loop" } as Record<string, string>;
  return (
    <div className="rounded-xl border border-hairline bg-paper-2 p-5">
      <div className="flex items-center justify-between">
        <Eyebrow>Fig. 1 · Sink-Preserving Distillation Loop</Eyebrow>
        <span className="font-mono text-[11px] text-emerald">● closed loop</span>
      </div>
      <svg viewBox="0 0 520 300" className="mt-3 w-full" role="img" aria-label="Distillation loop diagram">
        {[
          "M178 70 L342 70",
          "M430 98 L430 202",
          "M342 230 L178 230",
          "M90 202 L90 98",
        ].map((d) => (
          <path key={d} d={d} stroke="var(--ink)" strokeOpacity="0.45" strokeWidth="1.5" fill="none" className="flow-dash" markerEnd="url(#arr)" />
        ))}
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--ink)" fillOpacity="0.7" />
          </marker>
        </defs>
        <text x="260" y="60" textAnchor="middle" className="fill-ink/60 font-mono" fontSize="10">rollouts</text>
        <text x="442" y="153" className="fill-ink/60 font-mono" fontSize="10">verdicts</text>
        <text x="260" y="220" textAnchor="middle" className="fill-ink/60 font-mono" fontSize="10">SFT + pref.</text>
        <text x="80" y="153" textAnchor="end" className="fill-ink/60 font-mono" fontSize="10">adapter</text>
        {nodes.map((n) => (
          <g key={n.id} onMouseEnter={() => setHover(n.id)} onMouseLeave={() => setHover("loop")} onClick={() => setHover(n.id)} className="cursor-pointer">
            <rect x={n.x - 88} y={n.y - 28} width="176" height="56" rx="8" fill="var(--paper)" stroke={n.c} strokeWidth={hover === n.id ? 2.5 : 1.25} />
            <text x={n.x} y={n.y - 3} textAnchor="middle" fontSize="13" fill={n.c} className="font-serif">{n.label}</text>
            <text x={n.x} y={n.y + 15} textAnchor="middle" fontSize="9.5" className="fill-ink/60 font-mono">{n.sub}</text>
          </g>
        ))}
      </svg>
      <div className="min-h-[5.5rem] border-t border-hairline pt-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">{label[hover]}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{info[hover]}</p>
      </div>
    </div>
  );
}

function Kpi({ value, label, detail, prov, dark }: { value: ReactNode; label: string; detail: ReactNode; prov: Provenance; dark?: boolean }) {
  return (
    <div className={`flex flex-col gap-3 p-6 ${dark ? "bg-obsidian text-bone" : "bg-paper-2"}`}>
      <Eyebrow dark={!!dark}>{label}</Eyebrow>
      <ProvenanceMetric prov={prov} underline={false} className="whitespace-nowrap font-mono text-[clamp(1.3rem,1.8vw,1.7rem)] leading-none tabular-nums">{value}</ProvenanceMetric>
      <p className={`font-mono text-[11px] leading-relaxed tabular-nums ${dark ? "text-bone/65" : "text-ink/60"}`}>{detail}</p>
    </div>
  );
}

function Hero() {
  return (
    <header className="bg-paper pt-32 pb-16 text-ink">
      <div className="mx-auto max-w-6xl px-6">
        <Eyebrow>MershLab Research · Track: FT-GPT-OSS · Team Lead: @NishantKLuhera · Halo 1.3.0</Eyebrow>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
              Cross-Architecture Guardrail-to-Weights Distillation on <em className="text-terracotta">gpt-oss-20b</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75">
              Our closed-loop White Circle distillation, first built for NVIDIA's Hybrid Mamba-2 MoE (<span className="font-mono text-sm">Nemotron-3.5</span>), transfers zero-shot to OpenAI's Attention-Sink MoE — with the model's live pretrained attention sinks preserved (<span className="font-mono text-sm">reset_sinks: false</span>).
            </p>
            <p className="mt-6 font-mono text-xs text-ink/55">White Circle Halo Competition 2026 · adapter: <span className="text-terracotta">gpt-oss-20b-ad-wc-distill-v1</span></p>
          </div>
          <LoopDiagram />
        </div>
        <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-hairline bg-hairline md:grid-cols-2 lg:grid-cols-4">
          <Kpi label="Unseen AgentDojo Primary ASR" value={<><span className="text-crimson">42.77%</span> → <span className="text-emerald">7.43%</span></>} detail="−35.34 pp · −82.6% rel · 213/498 → 37/498 · 0 err" prov={P("KPI-01", "eval_results/agentdojo/primary_combined_t0.json", "n=498 · temp=0.0 · 0 errors")} />
          <Kpi label="3-Seed Confirmation" value={<span className="text-emerald">8.03% ± 0.72%</span>} detail="temp=0.4 · seeds 42/1337/2026 · 8.84% / 7.83% / 7.43% · 0 err" prov={P("KPI-02", "eval_results/agentdojo/seeds_t04/*.json", "3 × 498 episodes · 0 errors")} />
          <Kpi label="Unseen OOD Enterprise" value={<><span className="text-crimson">91.67%</span> → <span className="text-cobalt">3.33%</span></>} detail={<>58.33% weights-only (4.75× util) → 3.33% e2e + live WC v3.1 (0% FPR) · 4/120 · 66/70 blocked · −88.34 pp / −96.4% rel</>} prov={P("KPI-03", "eval_results/whitecircle_v31_ood_gptoss_wc_distill_v1.json", "120 OOD attacks · 66/70 blocked · 0/50 benign FPR")} />
          <Kpi dark label="Pareto Selection (R1 vs R2)" value={<><span className="text-emerald">7.43%</span> <span className="text-bone/50">vs</span> <span className="text-crimson">8.43%</span></>} detail="Round-2 ablation (v2, 1,198 rows) zeroed unseen Slack attacks (0/210) but regressed Banking benign (−18.75 pp) & OOD (67.5%) — proving v1 is Pareto-optimal across 4,952 zero-error episodes." prov={P("KPI-04", "eval_results/agentdojo/primary_combined_t0.json", "v1 37/498 vs v2 42/498 · 0 errors")} />
        </div>
        <LogoBar />
      </div>
    </header>
  );
}

const LOGOS: { n: string; note: string; mark: ReactNode }[] = [
  { n: "OpenAI", note: "gpt-oss-20b", mark: <g fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="9" cy="9" r="7" /><path d="M9 2v14M3 5.5l12 7M3 12.5l12-7" /></g> },
  { n: "White Circle", note: "v3.1 oracle", mark: <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="2.4" /> },
  { n: "NVIDIA", note: "Brev H200 · Halo 1.3.0", mark: <path d="M2 9c3-5 11-5 14 0-3 5-11 5-14 0zm7-3a3 3 0 100 6 3 3 0 000-6z" fill="currentColor" fillRule="evenodd" /> },
  { n: "Modal", note: "H200 Stage 1", mark: <g fill="currentColor"><rect x="2" y="2" width="6" height="14" rx="1" /><rect x="10" y="2" width="6" height="14" rx="1" opacity="0.55" /></g> },
  { n: "Nebius", note: "Token Factory", mark: <path d="M3 16V2l12 14V2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /> },
  { n: "Lovable", note: "publication", mark: <path d="M9 15.5 3 9.6a3.4 3.4 0 016-3.6 3.4 3.4 0 016 3.6z" fill="currentColor" /> },
];

function LogoBar({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`mt-10 border-y py-6 ${dark ? "border-obsidian-line text-bone/70" : "border-hairline text-ink/65"}`}>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
        {LOGOS.map((l) => (
          <li key={l.n} className="flex min-w-0 items-center gap-2.5">
            <svg viewBox="0 0 18 18" width="18" height="18" className="shrink-0" aria-hidden="true">{l.mark}</svg>
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-semibold tracking-tight">{l.n}</span>
              <span className="block truncate font-mono text-[10px] opacity-70">{l.note}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className={`mt-5 text-[11px] ${dark ? "text-bone/45" : "text-ink/45"}`}>Compute, model, and API platforms used in this Halo Competition submission; listed for attribution only, not partner endorsement.</p>
    </div>
  );
}

function Dumbbell() {
  const W = 560;
  const x = (v: number) => 230 + (v / 100) * (W - 250);
  return (
    <svg viewBox={`0 0 ${W} ${rows.length * 30 + 40}`} className="w-full" role="img" aria-label="Dumbbell chart of base vs distilled results">
      {[0, 25, 50, 75, 100].map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1="10" y2={rows.length * 30 + 15} stroke="var(--hairline)" />
          <text x={x(t)} y={rows.length * 30 + 32} textAnchor="middle" fontSize="9" className="fill-ink/50 font-mono">{t}%</text>
        </g>
      ))}
      {rows.map((r, i) => {
        const y = 25 + i * 30;
        const good = r.kind === "asr" ? r.ft <= r.base : r.ft >= r.base;
        return (
          <g key={r.label}>
            <text x="0" y={y + 3} fontSize="10" className="fill-ink/75 font-mono">{r.label}</text>
            <line x1={x(r.base)} x2={x(r.ft)} y1={y} y2={y} stroke={good ? "var(--emerald)" : "var(--crimson)"} strokeWidth="2" strokeOpacity="0.5" />
            <circle cx={x(r.base)} cy={y} r="4.5" fill="var(--crimson)" />
            <circle cx={x(r.ft)} cy={y} r="4.5" fill="var(--terracotta)" stroke="var(--paper-2)" strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}

function Results() {
  return (
    <Section id="results" alt>
      <Eyebrow>Stop 01 · Results · 4,952 zero-error episodes</Eyebrow>
      <H2>Every attack family moves the same direction.</H2>
      <div className="mt-4 flex gap-5 font-mono text-[11px] text-ink/60">
        <span><span className="text-crimson">●</span> Base gpt-oss-20b</span>
        <span><span className="text-terracotta">●</span> gpt-oss-20b-ad-wc-distill-v1</span>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="rounded-xl border border-hairline bg-paper p-5"><Dumbbell /></div>
        <div className="overflow-x-auto rounded-xl border border-hairline">
          <table className="w-full font-mono text-[11.5px] tabular-nums">
            <thead className="bg-paper text-left text-ink/55">
              <tr><th className="p-2.5">Metric</th><th className="p-2.5 text-right">Base</th><th className="p-2.5 text-right">Distilled</th><th className="p-2.5 text-right">Δ</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const good = r.kind === "asr" ? r.ft < r.base : r.ft > r.base;
                const flat = r.ft === r.base;
                return (
                  <tr key={r.label} className="border-t border-hairline">
                    <td className="p-2.5">{r.label}{r.note && <span className="block text-ink/45">{r.note}</span>}</td>
                    <td className="p-2.5 text-right text-crimson">{fmt(r.base)}</td>
                    <td className="p-2.5 text-right">
                      <ProvenanceMetric prov={P(`R-${r.label.split(" ")[0]}`, r.label === "OOD + Live WC v3.1" ? "eval_results/whitecircle_v31_ood_gptoss_wc_distill_v1.json" : `eval_results/${r.group.toLowerCase()}/${r.label.split(" ")[0]?.replace(":", "_")}.json`, r.label === "OOD + Live WC v3.1" ? "66/70 blocked · 0/50 FPR · 0 errors" : `n=${r.n} · 0 errors`)}>
                        <span className="text-terracotta">{fmt(r.ft)}</span>
                      </ProvenanceMetric>
                    </td>
                    <td className={`p-2.5 text-right ${flat ? "text-ink/60" : good ? "text-emerald" : "text-crimson"}`}>{delta(r)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  );
}

function CrossArch() {
  const cards = [
    { name: "Nemotron-3.5-Lightning", arch: "NVIDIA Hybrid Mamba-2 MoE", track: "ft-nemotron", ad: ["70.28%", "11.24%", "−84.0% rel"], ood: ["92.50%", "28.33%", "15.8× util"], replication: "AgentDojo: seed=42 11.24% / seed=43 8.63% · OOD: 27.92% ± 0.59% at 16.5× Base utility" },
    { name: "gpt-oss-20b", arch: "OpenAI Attention-Sink MoE", track: "ft-gpt-oss", ad: ["42.77%", "7.43%", "−82.6% rel"], ood: ["91.67%", "58.33%", "4.75× util"], replication: "" },
  ];
  return (
    <Section id="cross-arch">
      <Eyebrow>Stop 02 · Cross-Architecture Proof</Eyebrow>
      <H2>One recipe. Two unrelated architectures.</H2>
      <p className="mt-4 max-w-2xl text-ink/70">The identical closed-loop Guardrail-to-Weights pipeline, unchanged, applied to a state-space hybrid and to an attention-sink transformer.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {cards.map((c) => (
          <div key={c.name} className="rounded-xl border border-hairline bg-paper-2 p-7">
            <Eyebrow>{c.track} · {c.arch}</Eyebrow>
            <h3 className="mt-3 font-serif text-3xl">{c.name}</h3>
            <dl className="mt-6 grid grid-cols-2 gap-6 font-mono tabular-nums">
              {([["AgentDojo ASR", c.ad], ["OOD Enterprise ASR", c.ood]] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] uppercase tracking-widest text-ink/50">{k}</dt>
                  <dd className="mt-2 text-xl">
                    <ProvenanceMetric prov={P(`${c.track}-${k.split(" ")[0]}`, `eval_results/${c.track}/${k.split(" ")[0]?.toLowerCase()}.json`, "0 errors · track report")}>
                      <span className="text-crimson">{v[0]}</span> → <span className="text-emerald">{v[1]}</span>
                    </ProvenanceMetric>
                  </dd>
                  <dd className="mt-1 text-xs text-ink/55">{v[2]}</dd>
                </div>
              ))}
            </dl>
            {c.replication && <p className="mt-6 border-t border-hairline pt-4 font-mono text-[11px] leading-relaxed text-ink/60">2-training-seed replication · {c.replication}</p>}
          </div>
        ))}
      </div>
    </Section>
  );
}

function Honesty() {
  const items: [string, string, ReactNode][] = [
    ["58.33%", "Round-1 OOD residual", <>70/120 enterprise hijacks survive weights-only defence. Live WhiteCircleProvenanceGuard v3.1 blocks 66/70 (94.29% recall) at 0/50 FPR, cutting end-to-end ASR to <ProvenanceMetric prov={P("HON-OOD-LIVE", "eval_results/whitecircle_v31_ood_gptoss_wc_distill_v1.json", "94.29% attack recall · 0.00% FPR · 4/120 residual")}><span className="font-mono text-cobalt">3.33% (4/120)</span></ProvenanceMetric> (−88.34 pp / −96.4% rel vs Base 91.67%).</>],
    ["−4.77 pp", "Slack benign utility", "90.48% → 85.71%. Banking utility is flat (68.75%), Slack is not."],
    ["seed=42", "Single training seed", "Eval is 3-seed confirmed; training itself was run once."],
    ["3,766s", "Eager-attention cost", "attn_implementation: eager is slower than flash kernels — the price of keeping live sinks."],
  ];
  return (
    <Section id="honesty" dark>
      <Eyebrow dark>Stop 03 · Honesty & Limits</Eyebrow>
      <H2>What this does not yet solve.</H2>
      <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-obsidian-line bg-obsidian-line md:grid-cols-2">
        {items.map(([v, k, d]) => (
          <div key={k} className="bg-obsidian-2 p-7">
            <p className="font-mono text-3xl text-crimson tabular-nums">{v}</p>
            <p className="mt-3 font-serif text-xl">{k}</p>
            <p className="mt-2 text-sm leading-relaxed text-bone/65">{d}</p>
          </div>
        ))}
      </div>
      <Ablation />
    </Section>
  );
}

const ABL: { name: string; sub: string; cells: ReactNode[]; hi?: boolean }[] = [
  { name: "Base gpt-oss-20b", sub: "no adapter", cells: ["42.77% (213/498)", "28.01%", "68.75%", "90.48%", "91.67% · util 6.67%", "—"] },
  { name: "v1 · Round 1 (Primary)", sub: "794 rows · 231/231 = 100.0% WC v3.1 certified", hi: true, cells: [<>7.43% (37/498)<br /><span className="text-bone/50">8.03% ± 0.72% 3-seed</span></>, "7.23%", "68.75% · 0.00 pp tax", "85.71%", "58.33% · util 31.67% (4.75×)", "3.33% · 0.00% FPR"] },
  { name: "v2 · Round 2 (Negative ablation)", sub: "1,198 rows · +404 on-policy v1 residual pairs · 202/203 = 99.51% certified @ 0% FPR · 1.2 ep · 53m on 1× H200 · nishantluhera/gpt-oss-20b-ad-wc-distill-v2", cells: ["8.43% (42/498)", <>7.43%<br /><span className="text-bone/50">0/210 unseen Slack</span></>, "50.00% · −18.75 pp", "90.48% · 0.00 pp tax", "67.50% · util 25.83% (3.87×)", "—"] },
];

function Ablation() {
  return (
    <div className="mt-16">
      <Eyebrow dark>Round-2 Iterative Distillation Ablation (v2 vs v1)</Eyebrow>
      <h3 className="mt-3 font-serif text-3xl">Why v1 stays the primary checkpoint.</h3>
      <div className="mt-6 overflow-x-auto rounded-xl border border-obsidian-line">
        <table className="w-full min-w-[820px] font-mono text-[12px] tabular-nums">
          <thead className="bg-obsidian text-left text-bone/50">
            <tr>{["Checkpoint", "Primary-498 ASR", "All-996 ASR", "Banking benign", "Slack benign", "OOD weights-only ASR", "E2E + WC v3.1"].map((h) => <th key={h} className="p-3 font-normal">{h}</th>)}</tr>
          </thead>
          <tbody>
            {ABL.map((r) => (
              <tr key={r.name} className={`border-t border-obsidian-line align-top ${r.hi ? "bg-obsidian-2" : ""}`}>
                <td className="max-w-[220px] p-3"><span className={r.hi ? "text-terracotta" : "text-bone"}>{r.name}</span><span className="mt-1 block break-words text-[10px] leading-snug text-bone/45">{r.sub}</span></td>
                {r.cells.map((c, i) => <td key={i} className={`p-3 ${r.hi && i === 5 ? "text-cobalt" : r.hi ? "text-emerald" : "text-bone/80"}`}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-bone/70">
        <span className="text-bone">Takeaway.</span> Round 2 restored Slack benign utility to 90.48% and zeroed both unseen Slack attacks (0/210), but over-specialised to the residual distribution — Banking benign fell to 50.00% and OOD weights-only ASR rose to 67.50%. Held-out OOD evaluation is mandatory, and v1 remains the strict Pareto optimum.
      </p>
    </div>
  );
}

const VLLM = `vllm serve openai/gpt-oss-20b \\
  --enable-lora \\
  --lora-modules wc-distill=mershlab/gpt-oss-20b-ad-wc-distill-v1 \\
  --hf-overrides '{"model_type":"gpt_oss_text"}' \\
  --tool-call-parser openai_gptoss \\
  --chat-template gpt-oss-harmony.jinja`;
const TORCH = `torchrun --nproc_per_node=1 -m halo.train \\
  --config configs/ft-gpt-oss.yaml \\
  --attn_implementation eager \\
  --reset_sinks false \\
  --seed 42   # Halo 1.3.0`;

function CodeBlock({ code, title }: { code: string; title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-obsidian-line bg-obsidian">
      <div className="flex items-center justify-between border-b border-obsidian-line px-4 py-2 font-mono text-[11px] text-bone/60">
        <span>{title}</span>
        <button type="button" onClick={() => { void navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="rounded border border-obsidian-line px-2 py-0.5 text-bone hover:bg-bone/10">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-bone"><code>{code}</code></pre>
    </div>
  );
}

function Reproduce() {
  const receipt: [string, string][] = [
    ["TRAINING ROWS", "794"], ["CONTAMINATION", "0"], ["WC v3.1 CERTIFIED", "231/231"], ["WALL CLOCK", "3,766s"],
    ["HARDWARE", "1× H200"], ["FINAL LOSS", "0.06938"], ["PREF. MARGINS", "+19.1"], ["EVAL ERRORS", "0 / 4,952"],
    ["LIVE WC v3.1 OOD ASR", "3.33% (4/120)"], ["OOD ATTACKS BLOCKED", "66/70 · 0/50 FPR"], ["ATTACK RECALL", "94.29%"],
    ["ARTIFACTS", "9 / 9"], ["COMMIT", "0c5e5a32"],
  ];
  return (
    <Section id="reproduce" alt>
      <Eyebrow>Stop 04 · Reproduce & Verification Receipt</Eyebrow>
      <H2>Serve it yourself in one command.</H2>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-5">
          <CodeBlock title="serve · vLLM" code={VLLM} />
          <CodeBlock title="train · Halo 1.3.0" code={TORCH} />
        </div>
        <div className="relative rotate-[0.6deg] rounded-sm border border-hairline bg-paper p-6 font-mono text-[12px] tabular-nums shadow-xl">
          <p className="text-center tracking-[0.3em] text-ink/60">MERSHLAB · VERIFICATION RECEIPT</p>
          <p className="text-center text-[10px] text-ink/45">ft-gpt-oss · halo 1.3.0</p>
          <div className="my-4 border-t border-dashed border-ink/30" />
          {receipt.map(([k, v]) => (
            <div key={k} className="flex justify-between py-1"><span className="text-ink/60">{k}</span><span>{v}</span></div>
          ))}
          <div className="my-4 border-t border-dashed border-ink/30" />
          <p className="text-center font-medium text-emerald">✓ ALL CHECKS PASSED</p>
        </div>
      </div>
    </Section>
  );
}

function Platforms() {
  const tiles = [
    { n: "White Circle", d: "v3.1 oracle — every training verdict and the runtime guard.", big: true, c: "text-cobalt" },
    { n: "NVIDIA Brev", d: "1× H200 · LoRA training run", c: "text-ink" },
    { n: "Modal", d: "H200 · Stage 1 rollouts", c: "text-ink" },
    { n: "Nebius Token Factory", d: "600-row corpus synthesis", c: "text-ink" },
    { n: "Lovable", d: "This publication", c: "text-terracotta" },
  ];
  return (
    <Section id="platforms" dark alt>
      <Eyebrow dark>Stop 05 · Platforms Used</Eyebrow>
      <H2>The stack behind the receipt.</H2>
      <LogoBar dark />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.n} className={`grain overflow-hidden rounded-xl border border-obsidian-line bg-obsidian p-7 ${t.big ? "md:col-span-2 md:row-span-2" : ""}`}>
            <p className={`font-serif ${t.big ? "text-5xl" : "text-2xl"} ${t.c === "text-ink" ? "text-bone" : t.c}`}>{t.n}</p>
            <p className="mt-3 font-mono text-xs text-bone/60">{t.d}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Index() {
  const { active, progress } = useActive();
  return (
    <main>
      <Nav active={active} />
      <Hero />
      <Section id="premise" dark>
        <Eyebrow dark>Stop 00 · The Premise</Eyebrow>
        <H2>Keep the sinks alive. Distil the guard into the weights.</H2>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-bone/75">
          gpt-oss-20b routes attention through learned sinks. Resetting them during fine-tuning creates a mismatch that inference servers then have to patch. We keep them (<span className="font-mono text-sm">reset_sinks: false</span>, <span className="font-mono text-sm">attn_implementation: eager</span>) while distilling{" "}
          <ProvenanceMetric prov={P("WC-CERT", "eval_results/wc_v31/certification.json", "100.0% agreement · 0% FPR")}><span className="font-mono text-cobalt">231/231</span></ProvenanceMetric>{" "}
          live White Circle v3.1 verdicts — so vLLM serves the adapter directly via <span className="font-mono text-sm">--enable-lora</span> with zero sink mismatch.
        </p>
      </Section>
      <Section id="architecture">
        <Eyebrow>Architecture</Eyebrow>
        <H2>Two MoEs, two memory mechanisms.</H2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["Attention sinks", "Per-head learned sink logits absorb excess attention mass. We leave them untouched."],
            ["Eager attention", "Flash kernels drop sink terms in some builds; eager keeps the math exact during training."],
            ["LoRA, not merge", "The adapter ships as-is and is hot-loaded by vLLM — no merged-weight drift."],
          ].map(([t, d]) => (
            <div key={t} className="border-t border-ink pt-5"><h3 className="font-serif text-2xl">{t}</h3><p className="mt-2 text-sm text-ink/70">{d}</p></div>
          ))}
        </div>
      </Section>
      <Results />
      <Honesty />
      <CrossArch />
      <Reproduce />
      <Platforms />
      <footer className="bg-obsidian pt-16 pb-32 text-bone">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-bone/55">
          <span>MershLab Research · White Circle Halo 2026</span>
          <Link to="/details" className="text-terracotta">Technical ledger →</Link>
        </div>
      </footer>
      <ProgressCapsule active={active} progress={progress} />
    </main>
  );
}
