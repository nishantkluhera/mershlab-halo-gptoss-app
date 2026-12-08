import { describe, expect, it } from "vitest";

import { ARTIFACTS, delta, rows } from "@/components/halo/data";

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

  it("lists the live runtime result as the ninth verified artifact", () => {
    expect(ARTIFACTS).toHaveLength(9);
    expect(ARTIFACTS[8]).toBe("whitecircle_v31_ood_gptoss_wc_distill_v1.json");
  });
});
