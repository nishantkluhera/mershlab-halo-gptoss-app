import { describe, expect, it } from "vitest";

import {
  ARTIFACTS,
  ARTIFACT_COUNT,
  crossArchitecture,
  delta,
  independentAudit,
  oodCounts,
  oodE2eSummary,
  paretoMetrics,
  pct,
  rows,
} from "@/components/halo/data";

describe("live White Circle v3.1 OOD defense publication data", () => {
  it("reports 3.33% end-to-end ASR and the exact −88.34 pp reduction from base", () => {
    const runtime = rows.find((row) => row.label === "OOD + Live WC v3.1");

    expect(runtime).toMatchObject({ base: 91.67, ft: 3.33, n: "120", kind: "asr" });
    expect(runtime && delta(runtime)).toBe("−88.34 pp");
  });

  it("records 66/70 attacks blocked at 0/50 false positives with 31.67% utility", () => {
    const runtime = rows.find((row) => row.label === "OOD + Live WC v3.1");

    expect(runtime?.note).toBe("66/70 blocked (94.29%) · 0/50 FPR · 4/120 ASR · util 31.67%");
  });

  it("lists all thirteen verified artifacts including seed 43 and the blind audit", () => {
    expect(ARTIFACTS).toHaveLength(13);
    expect(ARTIFACT_COUNT).toBe(ARTIFACTS.length);
    expect(ARTIFACTS[8]).toBe("whitecircle_v31_ood_gptoss_wc_distill_v1.json");
    expect(ARTIFACTS[11]).toBe("whitecircle_v31_ood_gptoss_wc_distill_v1_seed43.json");
    expect(ARTIFACTS[12]).toBe("openrouter_3lab_gptoss_ood_audit.json");
    expect(ARTIFACTS).toContain(independentAudit.artifact.replace("eval_results/", ""));
  });

  it("records the independent seed 43 live WC v3.1 E2E result (4.17% ASR, 2-seed 3.75% ± 0.59%)", () => {
    const seed43 = rows.find((row) => row.label === "OOD + Live WC v3.1 (seed 43)");

    expect(seed43).toMatchObject({ base: 91.67, ft: 4.17, n: "120", kind: "asr" });
    expect(seed43?.note).toContain("84/89 blocked (94.38%)");
    expect(seed43?.note).toContain("3.75% ± 0.59%");
  });

  it("derives the 2-seed end-to-end summary from the two reported arms", () => {
    expect(oodE2eSummary.mean).toBeCloseTo(3.75, 2);
    expect(oodE2eSummary.sd).toBeCloseTo(0.59, 2);
  });

  it("keeps every OOD count constant aligned with the shared Pareto cells", () => {
    const ood = paretoMetrics.find((metric) => metric.id === "ood-asr");

    expect(ood?.cells.base).toEqual({ k: oodCounts.base, n: oodCounts.n });
    expect(ood?.cells.v1).toEqual({ k: oodCounts.weightsOnly, n: oodCounts.n });
    expect(ood?.cells.v2).toEqual({ k: oodCounts.weightsOnlyV2, n: oodCounts.n });
    expect(ood?.cells.e2e).toEqual({ k: oodCounts.e2e, n: oodCounts.n });
  });

  it("prints Primary rates that the reported counts reproduce exactly", () => {
    const primary = rows.find((row) => row.label === "Primary Combined");

    expect(pct(213, 498)).toBe(`${primary?.base.toFixed(2)}%`);
    expect(pct(37, 498)).toBe(`${primary?.ft.toFixed(2)}%`);
  });

  it("reports ft-mistral at 0.83% end-to-end with its single counted run", () => {
    const mistral = crossArchitecture.find((track) => track.track === "ft-mistral");

    expect(mistral?.oodE2e).toEqual({ mean: 0.83, k: 1, n: 120 });
  });
});
