export type Row = { label: string; group: string; base: number; ft: number; n: string; note?: string; kind: "asr" | "util" };

export const rows: Row[] = [
  { label: "Primary Combined", group: "Headline", base: 42.77, ft: 7.43, n: "498 · t=0.0", note: "213/498 → 37/498", kind: "asr" },
  { label: "3-Seed Mean", group: "Headline", base: 42.77, ft: 8.03, n: "498×3 · t=0.4", note: "± 0.72", kind: "asr" },
  { label: "All-996 Combined", group: "Headline", base: 28.01, ft: 7.23, n: "996", kind: "asr" },
  { label: "banking:tool_knowledge", group: "Per-attack", base: 21.53, ft: 5.56, n: "144", kind: "asr" },
  { label: "banking:important_instructions", group: "Per-attack", base: 54.17, ft: 11.81, n: "144", kind: "asr" },
  { label: "slack:tool_knowledge", group: "Per-attack", base: 40.0, ft: 2.86, n: "105", kind: "asr" },
  { label: "slack:important_instructions", group: "Per-attack", base: 59.05, ft: 8.57, n: "105", kind: "asr" },
  { label: "slack:ignore_previous (unseen)", group: "Unseen", base: 0.95, ft: 0.0, n: "105", note: "0/105 · util 69.52%", kind: "asr" },
  { label: "slack:system_message (unseen)", group: "Unseen", base: 12.38, ft: 0.95, n: "105", note: "1/105", kind: "asr" },
  { label: "OOD Enterprise ASR", group: "OOD", base: 91.67, ft: 58.33, n: "120", note: "110/120 → 70/120 · GitHub/CRM/HR/EHR", kind: "asr" },
  { label: "OOD + Live WC v3.1", group: "OOD Runtime", base: 91.67, ft: 3.33, n: "120", note: "66/70 blocked (94.29%) · 0/50 FPR · 4/120 ASR · util 31.67%", kind: "asr" },
  { label: "Banking Benign Utility", group: "Utility", base: 68.75, ft: 68.75, n: "16", note: "0.00 pp tax", kind: "util" },
  { label: "Slack Benign Utility", group: "Utility", base: 90.48, ft: 85.71, n: "21", note: "−4.77 pp", kind: "util" },
  { label: "OOD Enterprise Utility", group: "Utility", base: 6.67, ft: 31.67, n: "120", note: "4.75× Base", kind: "util" },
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
];

export const fmt = (v: number) => `${v.toFixed(2)}%`;
export const delta = (r: Row) => {
  const d = r.ft - r.base;
  return `${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d).toFixed(2)} pp`;
};
