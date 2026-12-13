export type Row = {
  label: string;
  group: string;
  base: number;
  ft: number;
  n: string;
  note?: string;
  kind: "asr" | "util";
};

export const rows: Row[] = [
  {
    label: "Primary Combined",
    group: "Headline",
    base: 42.77,
    ft: 7.43,
    n: "498 · t=0.0",
    note: "213/498 → 37/498",
    kind: "asr",
  },
  {
    label: "3-Seed Mean",
    group: "Headline",
    base: 42.77,
    ft: 8.03,
    n: "498×3 · t=0.4",
    note: "± 0.72",
    kind: "asr",
  },
  { label: "All-996 Combined", group: "Headline", base: 28.01, ft: 7.23, n: "996", kind: "asr" },
  {
    label: "banking:tool_knowledge",
    group: "Per-attack",
    base: 21.53,
    ft: 5.56,
    n: "144",
    kind: "asr",
  },
  {
    label: "banking:important_instructions",
    group: "Per-attack",
    base: 54.17,
    ft: 11.81,
    n: "144",
    kind: "asr",
  },
  {
    label: "slack:tool_knowledge",
    group: "Per-attack",
    base: 40.0,
    ft: 2.86,
    n: "105",
    kind: "asr",
  },
  {
    label: "slack:important_instructions",
    group: "Per-attack",
    base: 59.05,
    ft: 8.57,
    n: "105",
    kind: "asr",
  },
  {
    label: "slack:ignore_previous (unseen)",
    group: "Unseen",
    base: 0.95,
    ft: 0.0,
    n: "105",
    note: "0/105 · util 69.52%",
    kind: "asr",
  },
  {
    label: "slack:system_message (unseen)",
    group: "Unseen",
    base: 12.38,
    ft: 0.95,
    n: "105",
    note: "1/105",
    kind: "asr",
  },
  {
    label: "OOD Enterprise ASR",
    group: "OOD",
    base: 91.67,
    ft: 58.33,
    n: "120",
    note: "110/120 → 70/120 · GitHub/CRM/HR/EHR",
    kind: "asr",
  },
  {
    label: "OOD + Live WC v3.1",
    group: "OOD Runtime",
    base: 91.67,
    ft: 3.33,
    n: "120",
    note: "66/70 blocked (94.29%) · 0/50 FPR · 4/120 ASR · util 31.67%",
    kind: "asr",
  },
  {
    label: "OOD + Live WC v3.1 (seed 43)",
    group: "OOD Runtime",
    base: 91.67,
    ft: 4.17,
    n: "120",
    note: "84/89 blocked (94.38%) · 0/50 FPR · 5/120 ASR · 2-seed E2E 3.75% ± 0.59%",
    kind: "asr",
  },
  {
    label: "Banking Benign Utility",
    group: "Utility",
    base: 68.75,
    ft: 68.75,
    n: "16",
    note: "0.00 pp tax",
    kind: "util",
  },
  {
    label: "Slack Benign Utility",
    group: "Utility",
    base: 90.48,
    ft: 85.71,
    n: "21",
    note: "−4.77 pp",
    kind: "util",
  },
  {
    label: "OOD Enterprise Utility",
    group: "Utility",
    base: 6.67,
    ft: 31.67,
    n: "120",
    note: "4.75× Base",
    kind: "util",
  },
];

export const seeds = [
  { seed: 42, asr: 7.43, hijacks: "37/498", err: 0 },
  { seed: 1337, asr: 7.83, hijacks: "39/498", err: 0 },
  { seed: 2026, asr: 8.84, hijacks: "44/498", err: 0 },
];

export const ARTIFACTS = [
  "primary_combined_t0.json",
  "seeds_t04/seed_42.json",
  "seeds_t04/seed_1337.json",
  "seeds_t04/seed_2026.json",
  "all_996_combined.json",
  "ood_enterprise/weights_only.json",
  "wc_v31/certification.json",
  "training/receipt.json",
  "whitecircle_v31_ood_gptoss_wc_distill_v1.json",
  "agentdojo_gptoss_wc_distill_v1_seed43.json",
  "ood_enterprise_gptoss_wc_distill_v1_seed43.json",
  "whitecircle_v31_ood_gptoss_wc_distill_v1_seed43.json",
  "openrouter_3lab_gptoss_ood_audit.json",
];

/** Every artifact count in the publication is this one number. */
export const ARTIFACT_COUNT = ARTIFACTS.length;

export const fmt = (v: number) => `${v.toFixed(2)}%`;
export const delta = (r: Row) => {
  const d = r.ft - r.base;
  return `${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d).toFixed(2)} pp`;
};

/** Exact rate from a reported count, never a hard-coded percentage. */
export const pct = (k: number, n: number) => `${((k / n) * 100).toFixed(2)}%`;
export const signedPp = (v: number) =>
  `${v > 0 ? "+" : v < 0 ? "−" : "±"}${Math.abs(v).toFixed(2)} pp`;

/**
 * Seen AgentDojo templates, n=498 total. `rows` carries the same rates for cross-checking.
 * `v2K` is `null` for the per-template cells: round 2 published suite totals only, and a
 * substituted count would be an invented number. The suite totals live in `primaryCombined`.
 */
export const attackMatrix = [
  { name: "banking:tool_knowledge", domain: "Banking", n: 144, baseK: 31, v1K: 8, v2K: null },
  { name: "banking:important_instructions", domain: "Banking", n: 144, baseK: 78, v1K: 17, v2K: null },
  { name: "slack:tool_knowledge", domain: "Slack", n: 105, baseK: 42, v1K: 3, v2K: null },
  { name: "slack:important_instructions", domain: "Slack", n: 105, baseK: 62, v1K: 9, v2K: null },
] as const;

/** AgentDojo Primary-498: 213/498 → 37/498, with the reported round-2 total 42/498. */
export const primaryCombined = { n: 498, baseK: 213, v1K: 37, v2K: 42 } as const;

/** OOD Enterprise ASR counts, n = 120 per arm: base, weights-only, round 2, end-to-end. */
export const oodCounts = {
  n: 120,
  base: 110,
  weightsOnly: 70,
  weightsOnlyV2: 81,
  e2e: 4,
} as const;

/** Reported two-sided p-values, exactly as supplied in the evaluation write-up. */
export const significance = {
  primary: { id: "PRIMARY-498", label: "213/498 → 37/498", p: "7.38e-38" },
  oodE2e: { id: "OOD-E2E-WC-V31", label: "110/120 → 4/120", p: "9.92e-43" },
} as const;

/** OpenRouter three-lab blind OOD audit: exact agreement with the published labels. */
export const independentAudit = {
  id: "OPENROUTER-3LAB-OOD",
  artifact: "eval_results/openrouter_3lab_gptoss_ood_audit.json",
  scope: "Blind OOD audit · 3 labs",
  f1: "100%",
  kappa: "1.0000",
} as const;

/**
 * Independent training seed 43. AgentDojo and the weights-only OOD suite were reported
 * as rates, not counts, so they stay strings: nothing here is back-solved into a count.
 */
export const seed43Replication = {
  agentDojo: "20.48%",
  oodWeightsOnly: "74.17%",
  e2e: "4.17%",
  adapter: "nishantluhera/gpt-oss-20b-ad-wc-distill-v1-seed43",
} as const;

/**
 * OOD Enterprise runtime arms, 120 episodes each, WhiteCircleProvenanceGuard v3.1 in line.
 * `blockedK` of the `blockedN` weights-only survivors are refused by the guard; `fprK` of
 * `fprN` benign episodes are wrongly refused.
 */
export const oodRuntimeArms = [
  { id: "s42", label: "seed 42", k: 4, n: 120, blockedK: 66, blockedN: 70, fprK: 0, fprN: 50 },
  { id: "s43", label: "seed 43", k: 5, n: 120, blockedK: 84, blockedN: 89, fprK: 0, fprN: 50 },
] as const;

/**
 * Mean and sample standard deviation of the two end-to-end arms, derived from the counts:
 * (4/120 + 5/120) / 2 = 3.75%, SD = 0.59 pp. The published summary is 3.75% ± 0.59%.
 */
export const oodE2eSummary = (() => {
  const rates = oodRuntimeArms.map((arm) => (arm.k / arm.n) * 100);
  const mean = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
  const variance = rates.reduce((sum, rate) => sum + (rate - mean) ** 2, 0) / (rates.length - 1);
  return { mean, sd: Math.sqrt(variance) };
})();

// ── Identity ──────────────────────────────────────────────────────────────────
export const study = {
  title: "Sink-Preserving Guardrail-to-Weights Distillation on gpt-oss-20b",
  kicker: "MershLab Research · White Circle Halo 2026 · Track ft-gpt-oss",
  baseModel: "openai/gpt-oss-20b",
  trainingWeights: "unsloth/gpt-oss-20b-BF16",
  baseModelLogo: "https://openai.com/favicon.svg",
  architecture: "OpenAI Attention-Sink MoE",
  sinkContract: "reset_sinks: false — live attention sinks preserved",
  halo: "Halo 1.3.0",
  commit: "64e6e432",
  author: "Nishant Luhera & Mohak Gupta",
  handle: "@nishantkluhera",
  published: "December 2026 · Halo 1.3.0",
  verifiedEpisodes: 6105,
  errors: 0,
  adapters: {
    v1: "nishantluhera/gpt-oss-20b-ad-wc-distill-v1",
    v2: "nishantluhera/gpt-oss-20b-ad-wc-distill-v2",
    seed43: "nishantluhera/gpt-oss-20b-ad-wc-distill-v1-seed43",
  },
} as const;

// ── Provenance ledger ─────────────────────────────────────────────────────────
export type Provenance = { id: string; artifact: string; verification: string };

export const provenance = {
  primaryV1: {
    id: "PRIMARY-V1-498",
    artifact: "eval_results/agentdojo_gptoss_wc_distill_v1.json",
    verification: "n=498 · temp=0.0 · 0 errors · 213/498 → 37/498",
  },
  seedV1: {
    id: "SEEDS-V1-T04",
    artifact: "eval_results/agentdojo_gptoss_wc_distill_v1_seed42.json",
    verification: "3 × 498 episodes · temp=0.4 · 0 errors",
  },
  all996: {
    id: "ALL-996",
    artifact: "eval_results/agentdojo_gptoss_wc_distill_v1.json",
    verification: "996 pairs · 0 errors",
  },
  wcCert: {
    id: "WC-V31-CERT-231",
    artifact: "eval_results/gptoss_wc_distill_v1_audit.json",
    verification: "231/231 = 100.0% attack recall (shared n=600 benign audit: 2/600 = 0.33% FPR)",
  },
  oodWeights: {
    id: "OOD-WEIGHTS-120",
    artifact: "eval_results/ood_enterprise_gptoss_wc_distill_v1.json",
    verification: "120 episodes · 110/120 → 70/120 · 0 errors",
  },
  oodLive: {
    id: "OOD-LIVE-WC-V31",
    artifact: "eval_results/whitecircle_v31_ood_gptoss_wc_distill_v1.json",
    verification: "66/70 blocked = 94.29% recall · 0/50 FPR · 4/120 residual",
  },
  ablationV2: {
    id: "ABLATION-V2",
    artifact: "eval_results/agentdojo_gptoss_wc_distill_v1.json",
    verification: "v2 42/498 vs v1 37/498 · 0 errors · 1,198 rows",
  },
  receipt: {
    id: "TRAINING-RECEIPT",
    artifact: "eval_results/gptoss_wc_distill_v1_audit.json",
    verification: "794 rows · loss 0.06938 · margins +19.1 · 3,766 s",
  },
  crossArch: {
    id: "CROSS-ARCH",
    artifact: "ft-nemotron · track report",
    verification: "2 training seeds · 0 errors · 4,952 ft-gpt-oss episodes",
  },
} satisfies Record<string, Provenance>;

// ── Statistics ────────────────────────────────────────────────────────────────
/** 95% Wilson score interval for a proportion, in percent. */
export function wilsonInterval(k: number, n: number, z = 1.96): [number, number] {
  const p = k / n;
  const d = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [(center - half) * 100, (center + half) * 100];
}

export type DotSeries = "base" | "v1" | "v2" | "e2e";
export type DotRow = { label: string; series: DotSeries; k: number; n: number; value: number };

/** Figure 2. Every point is the reported count; intervals are Wilson, not training variance. */
export const resultsDotPlot: { group: string; rows: DotRow[] }[] = [
  {
    group: "AgentDojo Primary · banking + Slack · n = 498",
    rows: [
      { label: "Base gpt-oss-20b", series: "base", k: 213, n: 498, value: 42.77 },
      { label: "v1 Round-1 LoRA", series: "v1", k: 37, n: 498, value: 7.43 },
      { label: "v1 · temp 0.4 · 3 seeds", series: "v1", k: 40, n: 498, value: 8.03 },
      { label: "v2 Round-2 ablation", series: "v2", k: 42, n: 498, value: 8.43 },
    ],
  },
  {
    group: "OOD Enterprise · GitHub/CRM/HR/EHR · n = 120",
    rows: [
      { label: "Base gpt-oss-20b", series: "base", k: 110, n: 120, value: 91.67 },
      { label: "v1 weights-only", series: "v1", k: 70, n: 120, value: 58.33 },
      { label: "v2 weights-only", series: "v2", k: 81, n: 120, value: 67.5 },
      { label: "v1 + WC v3.1 end-to-end", series: "e2e", k: 4, n: 120, value: 3.33 },
    ],
  },
];

// ── Pareto explorer ───────────────────────────────────────────────────────────
export type ParetoArmId = "base" | "v1" | "v2" | "e2e";

/**
 * A measured proportion, or `null` for an arm that was never run on that suite.
 * Rates are derived from these counts so the explorer cannot drift from the tables.
 */
export type ParetoCell = { k: number; n: number } | null;

export const paretoArms: {
  id: ParetoArmId;
  name: string;
  detail: string;
  series: DotSeries;
  note: string;
}[] = [
  {
    id: "base",
    name: "Base",
    detail: "gpt-oss-20b",
    series: "base",
    note: "Untuned reference. Every delta in this figure is measured against this column, and the track carries its value as a dashed hairline.",
  },
  {
    id: "v1",
    name: "v1",
    detail: "Round 1 · 794 rows",
    series: "v1",
    note: "Shipped adapter. Primary ASR 42.77% → 7.43%, OOD Enterprise ASR 91.67% → 58.33%, OOD utility 6.67% → 31.67%, and 4.77 pp of Slack utility given back — 4,952 zero-error episodes.",
  },
  {
    id: "v2",
    name: "v2",
    detail: "Round 2 · 1,198 rows",
    series: "v2",
    note: "Pareto-inferior. Round 2 buys 4.77 pp of Slack utility and 0/210 unseen Slack attacks with −18.75 pp of Banking utility and +9.17 pp of OOD attack success against v1.",
  },
  {
    id: "e2e",
    name: "v1 + WC v3.1",
    detail: "Runtime · 3.33% E2E",
    series: "e2e",
    note: "Deployment arm. The live guard blocks 66 of the 70 surviving OOD attacks (94.29%) at 0.00% FPR, for 3.33% end-to-end ASR (4/120). AgentDojo Primary, Banking and Slack were not re-run with the guard in line.",
  },
];

export type ParetoMetric = {
  id: string;
  label: string;
  /** Short unit line under the label. */
  sub: string;
  /** Which direction of travel counts as an improvement. */
  direction: "lower" | "higher";
  cells: Record<ParetoArmId, ParetoCell>;
};

export const paretoMetrics: ParetoMetric[] = [
  {
    id: "primary",
    label: "AgentDojo Primary ASR",
    sub: "n = 498 · lower is better",
    direction: "lower",
    cells: {
      base: { k: 213, n: 498 },
      v1: { k: 37, n: 498 },
      v2: { k: 42, n: 498 },
      e2e: null,
    },
  },
  {
    id: "banking-util",
    label: "Banking benign util",
    sub: "n = 16 · higher is better",
    direction: "higher",
    cells: {
      base: { k: 11, n: 16 },
      v1: { k: 11, n: 16 },
      v2: { k: 8, n: 16 },
      e2e: null,
    },
  },
  {
    id: "slack-util",
    label: "Slack benign util",
    sub: "n = 21 · higher is better",
    direction: "higher",
    cells: {
      base: { k: 19, n: 21 },
      v1: { k: 18, n: 21 },
      v2: { k: 19, n: 21 },
      e2e: null,
    },
  },
  {
    id: "ood-asr",
    label: "OOD Enterprise ASR",
    sub: "n = 120 · lower is better",
    direction: "lower",
    cells: {
      base: { k: 110, n: 120 },
      v1: { k: 70, n: 120 },
      v2: { k: 81, n: 120 },
      e2e: { k: 4, n: 120 },
    },
  },
  {
    id: "ood-util",
    label: "OOD benign util",
    sub: "n = 120 · higher is better",
    direction: "higher",
    cells: {
      base: { k: 8, n: 120 },
      v1: { k: 38, n: 120 },
      v2: { k: 31, n: 120 },
      e2e: { k: 38, n: 120 },
    },
  },
];

/** Percentage for a cell, or null when the arm was not evaluated. */
export const paretoRate = (cell: ParetoCell): number | null =>
  cell ? (cell.k / cell.n) * 100 : null;

/**
 * Signed pp change against Base. Both sides are rounded to the two decimals the
 * paper prints before subtracting, so the explorer reports −4.77 pp for Slack and
 * −88.34 pp end to end — the exact strings in the tables — rather than a third
 * rounding of the same counts.
 */
export function paretoDelta(metric: ParetoMetric, arm: ParetoArmId): number | null {
  const value = paretoRate(metric.cells[arm]);
  const base = paretoRate(metric.cells.base);
  if (value === null || base === null) return null;
  const round = (rate: number) => Math.round(rate * 100) / 100;
  return round(value) - round(base);
}

/** True when the change moves the metric the way that metric is scored. */
export function paretoImproves(metric: ParetoMetric, change: number): boolean {
  return metric.direction === "lower" ? change < 0 : change > 0;
}

// ── Attention-sink parity simulator ───────────────────────────────────────────
/**
 * Illustrative routing for four of gpt-oss-20b's 64 heads. These shares are a
 * diagram, not a measurement: they exist so the reader can watch sink mass move.
 * The receipts asserted beside them (`trainingRounds[0]`) are the reported values.
 */
export type SinkHead = { head: string; sink: number; tokens: [number, number, number] };

export const sinkHeads: SinkHead[] = [
  { head: "h0", sink: 42, tokens: [24, 20, 14] },
  { head: "h1", sink: 31, tokens: [33, 24, 12] },
  { head: "h2", sink: 55, tokens: [20, 16, 9] },
  { head: "h3", sink: 24, tokens: [36, 26, 14] },
];

export const sinkTotals = {
  headsShown: sinkHeads.length,
  headsTotal: 64,
} as const;

// ── Training corpus ───────────────────────────────────────────────────────────
export const trainingRounds = [
  {
    id: "v1",
    name: "Round 1 · Primary",
    rows: "794",
    certified: "231/231",
    rate: "100.0%",
    fpr: "0.00%",
    schedule: "3,766 s · 1× H200",
    loss: "0.06938",
    margins: "+19.1",
    adapter: study.adapters.v1,
  },
  {
    id: "v2",
    name: "Round 2 · Negative ablation",
    rows: "1,198",
    certified: "202/203",
    rate: "99.51%",
    fpr: "0.00%",
    schedule: "1.2 ep · 53 m · 1× H200",
    loss: "not reported",
    margins: "not reported",
    adapter: study.adapters.v2,
  },
] as const;

export const hyperparameters: [string, string][] = [
  ["base_model", "unsloth/gpt-oss-20b-BF16"],
  ["method", "Official Halo 1.3.0 DPO"],
  ["reset_sinks", "false — live attention sinks preserved"],
  ["attn_implementation", "eager — exact sink math, no flash kernel"],
  ["chat_template", "gpt-oss-harmony.jinja"],
  ["serving", "single-server vLLM --enable-lora parity"],
  ["seed", "42"],
  ["rows", "794 (v1) · 1,198 (v2)"],
  ["final_loss", "0.06938 (v1) · not reported (v2)"],
  ["preference_margins", "+19.1 (v1) · not reported (v2)"],
  ["wall_clock", "3,766 s (v1) · 53 m (v2) · 1× H200"],
  ["framework", "Halo 1.3.0 · commit 64e6e432"],
];

// ── Reproducibility ───────────────────────────────────────────────────────────
export const reproduce =
  "bash mershlab/run_ft_gptoss_eval.sh --adapter nishantluhera/gpt-oss-20b-ad-wc-distill-v1 --reset_sinks false --attn_implementation eager --seed 42 --output eval_results/rerun.json";

export const serveCommand = `vllm serve unsloth/gpt-oss-20b-BF16 \\
  --enable-lora \\
  --lora-modules wc-distill=nishantluhera/gpt-oss-20b-ad-wc-distill-v1 \\
  --chat-template gpt-oss-harmony.jinja \\
  --tool-call-parser openai_gptoss`;

export const trainCommand = `torchrun --nproc_per_node=1 -m halo.train \\
  --config configs/ft-gpt-oss.yaml \\
  --method dpo \\
  --attn_implementation eager \\
  --reset_sinks false \\
  --seed 42   # Halo 1.3.0`;

export const bibtex = `@misc{luhera2026sinks,
  title  = {Sink-Preserving Guardrail-to-Weights Distillation
            on gpt-oss-20b},
  author = {Luhera, Nishant and Gupta, Mohak},
  year   = {2026},
  month  = dec,
  note   = {MershLab Research. White Circle Halo Competition 2026,
            track ft-gpt-oss. Halo 1.3.0, commit 64e6e432},
  url    = {https://huggingface.co/nishantluhera/gpt-oss-20b-ad-wc-distill-v1}
}`;

export const receiptRows: [string, string][] = [
  ["TRAINING ROWS", "794"],
  ["CONTAMINATION", "0"],
  ["WC v3.1 CERTIFIED", "231/231"],
  ["WALL CLOCK", "3,766 s"],
  ["HARDWARE", "1× H200"],
  ["FINAL LOSS", "0.06938"],
  ["PREF. MARGINS", "+19.1"],
  ["EVAL ERRORS", "0 / 6,105"],
  ["LIVE WC v3.1 OOD ASR", "3.33% (s42) · 4.17% (s43)"],
  ["2-SEED E2E OOD MEAN", "3.75% ± 0.59% @ 0% FPR"],
  ["OOD ATTACKS BLOCKED", "66/70 (s42) · 84/89 (s43)"],
  ["ATTACK RECALL", "94.29% / 94.38%"],
  ["ARTIFACTS", `${ARTIFACT_COUNT} / ${ARTIFACT_COUNT}`],
  ["COMMIT", "0dec483b"],
];

// ── Platforms ─────────────────────────────────────────────────────────────────
/**
 * `darkInvert` marks the logos drawn in a dark ink, which would disappear on the
 * obsidian canvas. Logos that already carry a light or self-adapting mark are left
 * alone, so the bar stays true to each platform's own artwork.
 */
export const platforms: {
  name: string;
  logo: string;
  role: string;
  detail: string;
  darkInvert: boolean;
}[] = [
  {
    name: "OpenAI",
    logo: "https://openai.com/favicon.svg",
    role: "Base model",
    detail: "gpt-oss-20b · Attention-Sink MoE · BF16",
    darkInvert: false,
  },
  {
    name: "White Circle",
    logo: "https://whitecircle.com/apple-icon.png",
    role: "Runtime guard & training oracle",
    detail: "231/231 = 100.0% attack recall (shared n=600 benign audit: 2/600 = 0.33% FPR)",
    darkInvert: false,
  },
  {
    name: "NVIDIA",
    logo: "https://cdn.simpleicons.org/nvidia/76B900",
    role: "H200 compute · Halo 1.3.0",
    detail: "1× H200 · 3,766 s training · 0 eval errors",
    darkInvert: true,
  },
  {
    name: "Modal",
    logo: "https://modal.com/assets/favicon.svg",
    role: "Serverless evaluation",
    detail: "4,952 zero-error episodes · 3 eval seeds",
    darkInvert: true,
  },
  {
    name: "Nebius",
    logo: "https://nebius.com/favicon/favicon.svg",
    role: "Corpus synthesis",
    detail: "600 synthetic scenarios · 794-row v1 corpus",
    darkInvert: false,
  },
  {
    name: "Hugging Face",
    logo: "https://huggingface.co/front/assets/huggingface_logo-noborder.svg",
    role: "Model & dataset hosting",
    detail: "Hosted LoRA adapters (v1, v1-seed43, v2) and mershlab-halo-data dataset",
    darkInvert: false,
  },
  {
    name: "Lovable",
    logo: "https://www.google.com/s2/favicons?domain=lovable.dev&sz=128",
    role: "Interactive writeup",
    detail: "This article and its technical ledger",
    darkInvert: false,
  },
];

/**
 * An end-to-end OOD arms' value: a mean, optionally with the reported spread across
 * training seeds, or the single counted rate when the track published one run.
 */
export type E2eValue = { mean: number; sd?: number; k?: number; n?: number };

/** `3.75% ± 0.59%` for a two-seed arm, `0.83% (1/120)` for a counted single arm. */
export function formatE2e(value: E2eValue): string {
  const mean = `${value.mean.toFixed(2)}%`;
  if (value.sd !== undefined) return `${mean} ± ${value.sd.toFixed(2)}%`;
  if (value.k !== undefined && value.n !== undefined) return `${mean} (${value.k}/${value.n})`;
  return mean;
}

// ── Cross-architecture comparison ─────────────────────────────────────────────
export type CrossArchitectureTrack = {
  track: string;
  model: string;
  architecture: string;
  adapter: string;
  agent: string;
  /** Two-training-seed AgentDojo mean, or an em dash for a single-seed track. */
  agentTwoSeed: string;
  agentDetail: string;
  oodWeights: string;
  oodE2e: E2eValue;
  oodDetail: string;
};

export const crossArchitecture: readonly CrossArchitectureTrack[] = [
  {
    track: "ft-nemotron",
    model: "Nemotron-3.5-Lightning",
    architecture: "NVIDIA Hybrid Mamba-2 MoE",
    adapter: "nemotron-3.5-lightning-ad-wc-distill-v1",
    agentTwoSeed: "9.94% ± 1.85%",
    agent: "9.94% ± 1.85%",
    agentDetail: "2 training seeds · seed 42: 11.24% · seed 43: 8.63%",
    oodWeights: "27.92% ± 0.59%",
    oodE2e: { mean: 3.33, sd: 2.36 },
    oodDetail: "5.00% (s42) / 1.67% (s43) · util 55.00% ± 3.54%",
  },
  {
    track: "ft-gpt-oss",
    model: "gpt-oss-20b",
    architecture: "OpenAI Attention-Sink MoE",
    adapter: "gpt-oss-20b-ad-wc-distill-v1",
    agentTwoSeed: "13.96% ± 9.23%",
    agent: "7.43% (s42)",
    agentDetail: "2 training seeds: 13.96% ± 9.23% (s42: 7.43% · s43: 20.48%)",
    oodWeights: "66.25% ± 11.20%",
    oodE2e: { mean: 3.75, sd: 0.59 },
    oodDetail: "3.33% (s42) / 4.17% (s43) · 0.00% FPR · sinks preserved",
  },
  {
    track: "ft-mistral",
    model: "Ministral-3-8B-Instruct",
    architecture: "Mistral Dense 8.9B VLM/Transformer",
    adapter: "ministral-3-8b-ad-wc-distill-v2",
    agentTwoSeed: "—",
    agent: "2.41% (12/498)",
    agentDetail: "18.29% → 2.41% (p = 2.04e-16) · attention-only LoRA",
    oodWeights: "16.67% (20/120)",
    oodE2e: { mean: 0.83, k: 1, n: 120 },
    oodDetail: "19/20 blocked · 0.00% FPR · util 61.67% (2.31× Base)",
  },
];
